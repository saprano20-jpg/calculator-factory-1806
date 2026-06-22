import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { z } from "zod";
import { getAgentEnvValue } from "./env-loader";
import { createRepository, pushRepository } from "./github-client";
import { createSiteFromGitHub, NetlifyApiError, triggerDeploy, validateNetlifyApiEnv } from "./netlify-client";
import { sanitizeSecrets } from "./sanitize";

const profileIds = ["calculators", "documents", "checklists", "construction", "business"] as const;
const profileIdSchema = z.enum(profileIds);
const siteNameSchema = z
  .string()
  .min(3)
  .max(50)
  .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/, "Use lowercase letters, numbers and hyphens only.");

const profileSchema = z.object({
  id: profileIdSchema,
  label: z.string().min(1),
  packageName: siteNameSchema,
  siteTitle: z.string().min(1),
  siteDescription: z.string().min(1),
  fallbackSiteUrl: z.string().url(),
  keepDataFiles: z.array(z.string().min(1)).min(1),
  filterKeywords: z.array(z.string().min(1)),
  primaryRoutes: z.array(z.string().min(1)),
  notes: z.array(z.string().min(1))
}).strict();

type SiteProfile = z.infer<typeof profileSchema>;

type ClonePlan = {
  profile: SiteProfile;
  siteName: string;
  targetDir: string;
  repoName: string;
  netlifySiteName: string;
  filesToCopy: string[];
  excludedFiles: string[];
  profileMutations: string[];
};

type CloneResult = {
  status: "preview" | "preview-only" | "completed" | "failed";
  confirmed: boolean;
  profile: string;
  siteName: string;
  targetDir: string;
  repoName: string;
  netlifySiteName: string;
  filesToCopyCount: number;
  filesToCopySample: string[];
  excludedFilesCount: number;
  profileMutations: string[];
  localGitStatus: "skipped" | "success" | "failed";
  githubStatus: "skipped" | "success" | "failed";
  githubUrl?: string;
  netlifyStatus: "skipped" | "success" | "failed";
  netlifyUrl?: string;
  deployStatus: "skipped" | "success" | "failed";
  warnings: string[];
  errors: string[];
};

const allMicroprojectFiles = [
  "business-ideas.json",
  "calculators.json",
  "checklists.json",
  "directories.json",
  "document-generators.json"
];

const excludedDirectories = new Set([
  ".git",
  ".next",
  ".turbo",
  ".vercel",
  "coverage",
  "dist",
  "node_modules",
  "out"
]);

const excludedFileNames = new Set([
  ".DS_Store",
  "Thumbs.db",
  "npm-debug.log",
  "pnpm-debug.log",
  "yarn-debug.log",
  "yarn-error.log",
  "tsconfig.tsbuildinfo"
]);

function normalizeRelativePath(path: string) {
  return path.replace(/\\/g, "/");
}

function getMissingFullCloneEnv() {
  const missing = [
    ["GITHUB_TOKEN", getAgentEnvValue("GITHUB_TOKEN")],
    ["GITHUB_OWNER", getAgentEnvValue("GITHUB_OWNER")],
    ["GITHUB_BRANCH", getAgentEnvValue("GITHUB_BRANCH")],
    ["NETLIFY_AUTH_TOKEN", getAgentEnvValue("NETLIFY_AUTH_TOKEN")]
  ]
    .filter(([, value]) => value.length === 0)
    .map(([key]) => key);
  const netlifyEnv = validateNetlifyApiEnv();

  return Array.from(new Set([...missing, ...netlifyEnv.missing]));
}

function parseArgs(argv: string[]) {
  const args = argv.slice(2);
  const profileId = args[0] ?? "";
  let siteName = "";
  let confirmed = false;

  for (let index = 1; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--confirm") {
      confirmed = true;
      continue;
    }

    if (arg === "--name") {
      siteName = args[index + 1] ?? "";
      index += 1;
      continue;
    }

    throw new Error(`Unsupported clone argument: ${arg}`);
  }

  return {
    profileId: profileIdSchema.parse(profileId),
    siteName,
    confirmed
  };
}

function loadProfile(profileId: string) {
  const profilePath = resolve(process.cwd(), "agent/profiles", `${profileId}.json`);

  return profileSchema.parse(JSON.parse(readFileSync(profilePath, "utf8")));
}

function isEnvFile(fileName: string) {
  return fileName === ".env" || (fileName.startsWith(".env.") && fileName !== ".env.example");
}

function getExclusionReason(relativePath: string, isDirectory: boolean) {
  const normalizedPath = normalizeRelativePath(relativePath);
  const parts = normalizedPath.split("/");
  const fileName = parts[parts.length - 1] ?? normalizedPath;

  if (isDirectory && excludedDirectories.has(fileName)) {
    return `directory:${fileName}`;
  }

  if (parts[0] === "agent" && parts[1] === "reports" && parts.length > 2) {
    return "agent reports";
  }

  if (normalizedPath === "agent/agent.config.local.json") {
    return "local agent config";
  }

  if (parts[0] === "agent" && parts[1] === "tasks" && parts[2] === "generated" && fileName !== ".gitkeep") {
    return "generated agent task";
  }

  if (!isDirectory && isEnvFile(fileName)) {
    return "env file";
  }

  if (!isDirectory && excludedFileNames.has(fileName)) {
    return `temporary file:${fileName}`;
  }

  if (!isDirectory && /\.(log|tmp|temp)$/i.test(fileName)) {
    return "temporary extension";
  }

  return null;
}

function collectCopyPlan(sourceDir: string) {
  const filesToCopy: string[] = [];
  const excludedFiles: string[] = [];

  function walk(currentDir: string) {
    for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
      const absolutePath = join(currentDir, entry.name);
      const relativePath = normalizeRelativePath(relative(sourceDir, absolutePath));
      const exclusionReason = getExclusionReason(relativePath, entry.isDirectory());

      if (exclusionReason) {
        excludedFiles.push(`${relativePath} (${exclusionReason})`);
        continue;
      }

      if (entry.isDirectory()) {
        walk(absolutePath);
        continue;
      }

      filesToCopy.push(relativePath);
    }
  }

  walk(sourceDir);

  return {
    filesToCopy: filesToCopy.sort(),
    excludedFiles: excludedFiles.sort()
  };
}

function buildPlan(profile: SiteProfile, siteName: string): ClonePlan {
  const parsedSiteName = siteNameSchema.parse(siteName || profile.packageName);
  const targetDir = resolve(process.cwd(), "..", parsedSiteName);
  const copyPlan = collectCopyPlan(process.cwd());

  return {
    profile,
    siteName: parsedSiteName,
    targetDir,
    repoName: parsedSiteName,
    netlifySiteName: parsedSiteName,
    filesToCopy: copyPlan.filesToCopy,
    excludedFiles: copyPlan.excludedFiles,
    profileMutations: [
      `Set package.json name to ${parsedSiteName}.`,
      `Set site title to ${profile.siteTitle}.`,
      "Rewrite src/lib/site.ts to prefer SITE_URL.",
      `Keep microproject data files: ${profile.keepDataFiles.join(", ")}.`,
      "Repair relatedItems to kept slugs.",
      "Create site.profile.json in the clone.",
      "Write clone README.md."
    ]
  };
}

function copyProjectFiles(plan: ClonePlan) {
  for (const relativePath of plan.filesToCopy) {
    const sourcePath = resolve(process.cwd(), relativePath);
    const targetPath = join(plan.targetDir, relativePath);

    mkdirSync(dirname(targetPath), { recursive: true });
    copyFileSync(sourcePath, targetPath);
  }
}

function readJsonArray(path: string) {
  if (!existsSync(path)) {
    return [];
  }

  const parsed = JSON.parse(readFileSync(path, "utf8"));

  if (!Array.isArray(parsed)) {
    throw new Error(`Expected JSON array: ${path}`);
  }

  return parsed as Array<Record<string, unknown>>;
}

function matchesProfileKeywords(item: Record<string, unknown>, keywords: string[]) {
  if (keywords.length === 0) {
    return true;
  }

  const haystack = JSON.stringify(item).toLowerCase();

  return keywords.some((keyword) => haystack.includes(keyword.toLowerCase()));
}

function getSlug(item: Record<string, unknown>) {
  return typeof item.slug === "string" ? item.slug : "";
}

function repairRelatedItems(files: Map<string, Array<Record<string, unknown>>>) {
  const allItems = Array.from(files.values()).flat();
  const keptSlugs = new Set(allItems.map(getSlug).filter(Boolean));
  const fallbackByCategory = new Map<string, string[]>();

  for (const item of allItems) {
    const category = typeof item.category === "string" ? item.category : "default";
    const slugs = fallbackByCategory.get(category) ?? [];

    slugs.push(getSlug(item));
    fallbackByCategory.set(category, slugs.filter(Boolean));
  }

  for (const items of files.values()) {
    for (const item of items) {
      const slug = getSlug(item);
      const category = typeof item.category === "string" ? item.category : "default";
      const relatedItems = Array.isArray(item.relatedItems) ? item.relatedItems : [];
      const repaired = relatedItems
        .filter((related): related is string => typeof related === "string")
        .filter((related) => related !== slug && keptSlugs.has(related));
      const fallback = (fallbackByCategory.get(category) ?? [])
        .filter((related) => related !== slug && !repaired.includes(related));

      item.relatedItems = [...repaired, ...fallback].slice(0, 3);
    }
  }
}

function applyProfileData(targetDir: string, profile: SiteProfile) {
  const dataDir = join(targetDir, "src/data/microprojects");
  const keepDataFiles = new Set(profile.keepDataFiles);
  const nextFiles = new Map<string, Array<Record<string, unknown>>>();

  for (const fileName of allMicroprojectFiles) {
    const filePath = join(dataDir, fileName);
    const shouldKeep = keepDataFiles.has(fileName);
    const items = shouldKeep
      ? readJsonArray(filePath).filter((item) => matchesProfileKeywords(item, profile.filterKeywords))
      : [];

    nextFiles.set(fileName, items);
  }

  repairRelatedItems(nextFiles);

  for (const [fileName, items] of nextFiles) {
    writeFileSync(join(dataDir, fileName), `${JSON.stringify(items, null, 2)}\n`, "utf8");
  }
}

function updatePackageJson(targetDir: string, siteName: string) {
  const packageJsonPath = join(targetDir, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as Record<string, unknown>;

  packageJson.name = siteName;
  writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, "utf8");
}

function updateSiteConfig(targetDir: string, profile: SiteProfile, siteName: string) {
  const siteTsPath = join(targetDir, "src/lib/site.ts");
  const fallbackSiteUrl = `https://${siteName}.netlify.app`;

  writeFileSync(siteTsPath, `export const productionSiteUrl = process.env.SITE_URL?.trim() || "${fallbackSiteUrl}";

export function getSiteUrl() {
  const siteUrl = process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim();

  return (siteUrl && siteUrl.length > 0 ? siteUrl : productionSiteUrl).replace(/\\/$/, "");
}
`, "utf8");

  writeFileSync(join(targetDir, "site.profile.json"), `${JSON.stringify({
    profile: profile.id,
    siteName,
    title: profile.siteTitle,
    description: profile.siteDescription,
    primaryRoutes: profile.primaryRoutes,
    generatedFrom: "MicroProject Factory"
  }, null, 2)}\n`, "utf8");
}

function updateLayoutMetadata(targetDir: string, profile: SiteProfile) {
  const layoutPath = join(targetDir, "src/app/layout.tsx");
  let layout = readFileSync(layoutPath, "utf8");

  layout = layout.replace(/MicroProject Factory/g, profile.siteTitle);
  layout = layout.replace(
    /description: "[\s\S]*?",\r?\n  metadataBase:/,
    `description: ${JSON.stringify(profile.siteDescription)},\n  metadataBase:`
  );
  layout = layout.replace(
    /description: "[\s\S]*?"\r?\n};/,
    `description: ${JSON.stringify(profile.siteDescription)}\n};`
  );

  writeFileSync(layoutPath, layout, "utf8");
}

function updateEnvExample(targetDir: string) {
  const envExamplePath = join(targetDir, ".env.example");
  const existing = existsSync(envExamplePath) ? readFileSync(envExamplePath, "utf8") : "";
  const next = existing.includes("SITE_URL=")
    ? existing
    : `${existing.trimEnd()}\nSITE_URL=\nNEXT_PUBLIC_SITE_URL=\n`;

  writeFileSync(envExamplePath, `${next.trimEnd()}\n`, "utf8");
}

function writeCloneReadme(targetDir: string, profile: SiteProfile, siteName: string) {
  writeFileSync(join(targetDir, "README.md"), `# ${profile.siteTitle}

Generated from MicroProject Factory with the AI Developer Agent Site Cloner.

## Profile

- Profile: ${profile.id}
- Site name: ${siteName}
- Description: ${profile.siteDescription}
- Primary routes: ${profile.primaryRoutes.join(", ")}

## Local Development

\`\`\`bash
npm install
npm run dev
\`\`\`

## Production URL

Set \`SITE_URL\` in Netlify. The sitemap and robots route read this value through \`src/lib/site.ts\`.

## Notes

${profile.notes.map((note) => `- ${note}`).join("\n")}
`, "utf8");
}

function applySiteProfile(plan: ClonePlan) {
  updatePackageJson(plan.targetDir, plan.siteName);
  updateSiteConfig(plan.targetDir, plan.profile, plan.siteName);
  updateLayoutMetadata(plan.targetDir, plan.profile);
  updateEnvExample(plan.targetDir);
  applyProfileData(plan.targetDir, plan.profile);
  writeCloneReadme(plan.targetDir, plan.profile, plan.siteName);
}

function runCommand(command: string, args: string[], cwd: string) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    shell: false
  });

  if (result.status !== 0) {
    throw new Error(sanitizeSecrets(`${command} ${args.join(" ")} failed: ${result.stderr || result.stdout}`));
  }
}

function initializeGitRepository(targetDir: string) {
  runCommand("git", ["init"], targetDir);
  runCommand("git", ["config", "user.name", "AI Developer Agent"], targetDir);
  runCommand("git", ["config", "user.email", "agent@local"], targetDir);
  runCommand("git", ["add", "."], targetDir);
  runCommand("git", ["commit", "-m", "Initial clone from MicroProject Factory"], targetDir);
}

function buildResult(plan: ClonePlan, confirmed: boolean): CloneResult {
  return {
    status: confirmed ? "completed" : "preview",
    confirmed,
    profile: plan.profile.id,
    siteName: plan.siteName,
    targetDir: plan.targetDir,
    repoName: plan.repoName,
    netlifySiteName: plan.netlifySiteName,
    filesToCopyCount: plan.filesToCopy.length,
    filesToCopySample: plan.filesToCopy.slice(0, 80),
    excludedFilesCount: plan.excludedFiles.length,
    profileMutations: plan.profileMutations,
    localGitStatus: "skipped",
    githubStatus: "skipped",
    netlifyStatus: "skipped",
    deployStatus: "skipped",
    warnings: [],
    errors: []
  };
}

function renderResult(result: CloneResult) {
  const lines = [
    `Site clone ${result.status}`,
    `Profile: ${result.profile}`,
    `Site name: ${result.siteName}`,
    `Target folder: ${result.targetDir}`,
    `GitHub repo: ${result.repoName}`,
    `Netlify site: ${result.netlifySiteName}`,
    `Files to copy: ${result.filesToCopyCount}`,
    `Excluded entries: ${result.excludedFilesCount}`,
    `Local git: ${result.localGitStatus}`,
    `GitHub: ${result.githubStatus}${result.githubUrl ? ` (${result.githubUrl})` : ""}`,
    `Netlify: ${result.netlifyStatus}${result.netlifyUrl ? ` (${result.netlifyUrl})` : ""}`,
    `Deploy: ${result.deployStatus}`,
    "",
    "Profile mutations:",
    ...result.profileMutations.map((item) => `- ${item}`),
    "",
    "Files sample:",
    ...result.filesToCopySample.map((item) => `- ${item}`)
  ];

  if (result.warnings.length > 0) {
    lines.push("", "Warnings:", ...result.warnings.map((item) => `- ${item}`));
  }

  if (result.errors.length > 0) {
    lines.push("", "Errors:", ...result.errors.map((item) => `- ${item}`));
  }

  return sanitizeSecrets(lines.join("\n"));
}

function createNetlifySiteNameFallback(siteName: string) {
  const timestamp = new Date()
    .toISOString()
    .replace(/\D/g, "")
    .slice(2, 14);

  return `${siteName}-${timestamp}`;
}

function isNetlifySubdomainConflict(error: unknown) {
  if (!(error instanceof NetlifyApiError) || error.status !== 422) {
    return false;
  }

  const bodyText = typeof error.body === "string" ? error.body : JSON.stringify(error.body);
  const message = `${error.message} ${bodyText}`.toLowerCase();

  return message.includes("subdomain") && message.includes("unique");
}

async function createNetlifySiteWithSingleRetry(repoName: string, siteName: string, result: CloneResult) {
  try {
    return await createSiteFromGitHub(repoName, siteName);
  } catch (error) {
    if (!isNetlifySubdomainConflict(error)) {
      throw error;
    }

    const fallbackSiteName = createNetlifySiteNameFallback(siteName);

    result.warnings.push(`Netlify site name ${siteName} is already taken. Retrying once with ${fallbackSiteName}.`);
    result.netlifySiteName = fallbackSiteName;

    return createSiteFromGitHub(repoName, fallbackSiteName);
  }
}

async function runConfirmedClone(plan: ClonePlan, result: CloneResult) {
  if (existsSync(plan.targetDir)) {
    throw new Error(`Target folder already exists: ${plan.targetDir}`);
  }

  const missingEnv = getMissingFullCloneEnv();

  if (missingEnv.length > 0) {
    result.status = "preview-only";
    result.warnings.push(`Confirmed clone was not executed because required env is missing: ${missingEnv.join(", ")}.`);
    result.warnings.push("No folder, GitHub repository or Netlify site was created.");
    return result;
  }

  mkdirSync(plan.targetDir, { recursive: true });

  try {
    copyProjectFiles(plan);
    applySiteProfile(plan);
    initializeGitRepository(plan.targetDir);
    result.localGitStatus = "success";

    const repo = await createRepository(plan.repoName, false);

    result.githubStatus = "success";
    result.githubUrl = repo.htmlUrl;
    pushRepository(repo.cloneUrl, plan.targetDir);

    const site = await createNetlifySiteWithSingleRetry(plan.repoName, plan.netlifySiteName, result);

    result.netlifyStatus = "success";
    result.netlifySiteName = site.name;
    result.netlifyUrl = site.url;

    const deployResult = await triggerDeploy(site.id);

    result.deployStatus = deployResult.status;
    if (deployResult.status !== "success") {
      result.warnings.push(deployResult.reason ?? "Netlify deploy did not report success.");
    }
  } catch (error) {
    result.status = "failed";
    result.errors.push(error instanceof Error ? error.message : String(error));

    if (existsSync(join(plan.targetDir, ".git")) && result.githubStatus === "skipped") {
      result.githubStatus = "failed";
    }

    throw error;
  }

  return result;
}

async function main() {
  const cli = parseArgs(process.argv);
  const profile = loadProfile(cli.profileId);
  const plan = buildPlan(profile, cli.siteName);
  const result = buildResult(plan, cli.confirmed);

  if (!cli.confirmed) {
    console.log(renderResult(result));
    return;
  }

  try {
    const completed = await runConfirmedClone(plan, result);

    console.log(renderResult(completed));
  } catch {
    if (result.status === "failed" && existsSync(plan.targetDir) && statSync(plan.targetDir).isDirectory()) {
      result.warnings.push("Partial target folder may exist. Review it before retrying.");
    }

    console.log(renderResult(result));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(sanitizeSecrets(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});
