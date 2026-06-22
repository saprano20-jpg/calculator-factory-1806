import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { z } from "zod";
import { createCommitSummary, createOrUpdateFile, getRepoInfo } from "./github-client";
import { createNetlifyDeploySummary, triggerBuildHook } from "./netlify-client";
import { sanitizeSecrets } from "./sanitize";
import { formatAgentReportForTelegram, sendTelegramMessage } from "./telegram-client";
import {
  generateCalculatorMicroprojects,
  generateChecklistMicroprojects,
  generateDocumentMicroprojects,
  generatePdfProductMicroprojects,
  repairRelatedItems
} from "./generators/microproject-generator";
import { runChecks } from "./run-checks";

const forbiddenPathParts = [".git", "node_modules"];
const forbiddenExactFiles = [".env", "package-lock.json"];
const defaultTaskPath = "agent/tasks/example-task.json";
const defaultConfigPath = "agent/agent.config.example.json";
const localConfigPath = "agent/agent.config.local.json";

const modeSchema = z.enum(["draft", "commit"]);

const configSchema = z.object({
  githubOwner: z.string().min(1),
  githubRepo: z.string().min(1),
  githubBranch: z.string().min(1),
  netlifyBuildHookUrl: z.string().min(1),
  telegramChatId: z.string().min(1),
  allowedPaths: z.array(z.string().min(1)).min(1),
  maxFilesPerRun: z.number().int().positive(),
  mode: modeSchema.default("draft"),
  allowCommit: z.boolean().default(false),
  allowDeploy: z.boolean().default(false),
  allowTelegramDelivery: z.boolean().default(false)
}).strict();

const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  type: z.string().min(1),
  priority: z.enum(["low", "medium", "high"]),
  instructions: z.string().min(1),
  targetFiles: z.array(z.string().min(1)).min(1),
  acceptanceCriteria: z.array(z.string().min(1)).min(1),
  createdAt: z.string().datetime(),
  mode: modeSchema.optional()
}).strict();

type AgentConfig = z.infer<typeof configSchema>;
type AgentTask = z.infer<typeof taskSchema>;
type AgentMode = z.infer<typeof modeSchema>;

type GithubCommitResult = {
  file: string;
  sha: string;
  url: string;
};

type GeneratedProjectBase = {
  slug: string;
  relatedItems: string[];
};

type RunReport = {
  taskId: string;
  title: string;
  status: "completed" | "refused" | "failed";
  mode: AgentMode;
  configPath: string;
  targetFiles: string[];
  changedFiles: string[];
  addedCount: number;
  createdSlugs: string[];
  duplicateSlugs: string[];
  checks: string[];
  githubCommits: GithubCommitResult[];
  commitStatus: "skipped" | "success" | "failed";
  commitSkippedReason: string | null;
  deployHookStatus: "skipped" | "success" | "failed";
  deploySkippedReason: string | null;
  deploySummary: string | null;
  telegramStatus: "skipped" | "sent" | "failed";
  telegramSkippedReason: string | null;
  errors: string[];
};

function parseCliArgs(argv: string[]) {
  const args = argv.slice(2);
  let taskPath = defaultTaskPath;
  let configPath: string | null = null;
  let mode: AgentMode | null = null;

  for (const arg of args) {
    if (arg.startsWith("--mode=")) {
      mode = modeSchema.parse(arg.slice("--mode=".length));
      continue;
    }

    if (arg.startsWith("--config=")) {
      configPath = arg.slice("--config=".length);
      continue;
    }

    if (!arg.startsWith("--")) {
      taskPath = arg;
    }
  }

  return {
    taskPath,
    configPath,
    mode
  };
}

function loadJson(path: string): unknown {
  return JSON.parse(readFileSync(resolve(process.cwd(), path), "utf8"));
}

function loadAgentConfig(configPathOverride: string | null) {
  const configPath = configPathOverride ?? (existsSync(resolve(process.cwd(), localConfigPath)) ? localConfigPath : defaultConfigPath);

  return {
    config: configSchema.parse(loadJson(configPath)),
    configPath
  };
}

function normalizePath(path: string): string {
  const normalized = path.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/+$/, "");

  if (/^[a-zA-Z]:/.test(normalized) || normalized.includes("\0")) {
    throw new Error(`Absolute or invalid paths are not allowed: ${path}`);
  }

  const parts = normalized.split("/").filter(Boolean);

  if (parts.includes("..")) {
    throw new Error(`Path traversal is not allowed: ${path}`);
  }

  return parts.join("/");
}

function isForbiddenPath(path: string): boolean {
  const normalized = normalizePath(path);
  const parts = normalized.split("/");
  const fileName = parts[parts.length - 1] ?? normalized;

  return forbiddenExactFiles.includes(fileName)
    || fileName.startsWith(".env")
    || forbiddenPathParts.some((part) => parts.includes(part));
}

function isAllowedPath(path: string, allowedPaths: string[]): boolean {
  const normalized = normalizePath(path);

  return allowedPaths
    .map(normalizePath)
    .some((allowedPath) => normalized === allowedPath || normalized.startsWith(`${allowedPath}/`));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readFileIfExists(path: string): string | null {
  const absolutePath = resolve(process.cwd(), normalizePath(path));

  return existsSync(absolutePath) ? readFileSync(absolutePath, "utf8") : null;
}

function readJsonArray(path: string): unknown[] {
  const rawContent = readFileIfExists(path);

  if (rawContent === null) {
    return [];
  }

  const parsed = JSON.parse(rawContent);

  if (!Array.isArray(parsed)) {
    throw new Error(`Target file must contain a JSON array: ${path}`);
  }

  return parsed;
}

function writeJsonArray(path: string, items: unknown[]): void {
  const absolutePath = resolve(process.cwd(), normalizePath(path));

  mkdirSync(dirname(absolutePath), { recursive: true });
  writeFileSync(absolutePath, `${JSON.stringify(items, null, 2)}\n`, "utf8");
}

function getSlug(item: unknown): string | null {
  if (!isRecord(item) || typeof item.slug !== "string") {
    return null;
  }

  return item.slug;
}

function findDuplicates(slugs: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const slug of slugs) {
    if (seen.has(slug)) {
      duplicates.add(slug);
    }

    seen.add(slug);
  }

  return Array.from(duplicates);
}

function collectSlugScan(basePath: string, allowedPaths: string[]) {
  const normalizedBasePath = normalizePath(basePath);

  if (!isAllowedPath(normalizedBasePath, allowedPaths)) {
    throw new Error(`Slug scan path is outside allowedPaths: ${basePath}`);
  }

  const absoluteBasePath = resolve(process.cwd(), normalizedBasePath);
  const allSlugs: string[] = [];

  for (const fileName of readdirSync(absoluteBasePath)) {
    if (!fileName.endsWith(".json")) {
      continue;
    }

    for (const item of readJsonArray(`${normalizedBasePath}/${fileName}`)) {
      const slug = getSlug(item);

      if (slug) {
        allSlugs.push(slug);
      }
    }
  }

  return {
    slugs: new Set(allSlugs),
    duplicateSlugs: findDuplicates(allSlugs)
  };
}

function assessTask(task: AgentTask, config: AgentConfig): string[] {
  const reasons: string[] = [];

  if (task.acceptanceCriteria.length === 0) {
    reasons.push("Task must include acceptanceCriteria.");
  }

  if (task.targetFiles.length > config.maxFilesPerRun) {
    reasons.push(`Task targets ${task.targetFiles.length} files, above maxFilesPerRun=${config.maxFilesPerRun}.`);
  }

  for (const targetFile of task.targetFiles) {
    if (isForbiddenPath(targetFile)) {
      reasons.push(`Forbidden target path: ${targetFile}`);
    }

    if (!isAllowedPath(targetFile, config.allowedPaths)) {
      reasons.push(`Target path is outside allowedPaths: ${targetFile}`);
    }
  }

  const broadSignals = [
    "entire project",
    "all files",
    "весь проект",
    "все файлы",
    "переписать архитектуру",
    "rewrite architecture"
  ];
  const instructions = task.instructions.toLowerCase();

  if (broadSignals.some((signal) => instructions.includes(signal))) {
    reasons.push("Task appears too broad and needs a narrower scope.");
  }

  if (task.type === "generate_microprojects") {
    if (task.targetFiles.length !== 1) {
      reasons.push("generate_microprojects tasks must target exactly one JSON file.");
    }

    const targetFile = task.targetFiles[0];

    if (!targetFile.endsWith(".json")) {
      reasons.push("generate_microprojects target must be a JSON file.");
    }

    if (!normalizePath(targetFile).startsWith("src/data/microprojects/")) {
      reasons.push("generate_microprojects can only write inside src/data/microprojects.");
    }
  }

  return reasons;
}

function validateCommitTargets(files: string[], config: AgentConfig): string[] {
  const errors: string[] = [];

  for (const file of files) {
    if (isForbiddenPath(file)) {
      errors.push(`Forbidden commit target: ${file}`);
    }

    if (!isAllowedPath(file, config.allowedPaths)) {
      errors.push(`Commit target is outside allowedPaths: ${file}`);
    }
  }

  return errors;
}

function renderList(items: string[]) {
  return items.length > 0 ? items.map((item) => `- ${item}`).join("\n") : "- none";
}

function renderCommitList(items: GithubCommitResult[]) {
  return items.length > 0 ? items.map((item) => `- ${item.file}: ${item.sha} (${item.url})`).join("\n") : "- none";
}

function renderReport(report: RunReport): string {
  return `# Agent Report: ${report.taskId}

## Summary

- Status: ${report.status}
- Mode: ${report.mode}
- Config: ${report.configPath}
- Added objects: ${report.addedCount}
- Target files: ${report.targetFiles.join(", ")}
- Changed files: ${report.changedFiles.length}
- Commit status: ${report.commitStatus}
- Commit skipped reason: ${report.commitSkippedReason ?? "none"}
- Deploy hook status: ${report.deployHookStatus}
- Deploy skipped reason: ${report.deploySkippedReason ?? "none"}
- Telegram status: ${report.telegramStatus}
- Telegram skipped reason: ${report.telegramSkippedReason ?? "none"}

## Changed Files

${renderList(report.changedFiles)}

## Created Slugs

${renderList(report.createdSlugs)}

## Checks Passed

${renderList(report.checks)}

## Duplicate Slugs

${renderList(report.duplicateSlugs)}

## GitHub Commits

${renderCommitList(report.githubCommits)}

## Deploy

${report.deploySummary ?? "none"}

## Errors

${renderList(report.errors)}
`;
}

function writeReport(report: RunReport): string {
  const date = new Date().toISOString().slice(0, 10);
  const safeTaskId = report.taskId.replace(/[^a-zA-Z0-9._-]/g, "-");
  const reportPath = resolve(process.cwd(), "agent/reports", `${date}-${safeTaskId}.md`);

  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, sanitizeSecrets(renderReport(report)), "utf8");

  return reportPath;
}

function buildInitialReport(task: AgentTask, mode: AgentMode, configPath: string): RunReport {
  return {
    taskId: task.id,
    title: task.title,
    status: "failed",
    mode,
    configPath,
    targetFiles: task.targetFiles.map(normalizePath),
    changedFiles: [],
    addedCount: 0,
    createdSlugs: [],
    duplicateSlugs: [],
    checks: [],
    githubCommits: [],
    commitStatus: "skipped",
    commitSkippedReason: null,
    deployHookStatus: "skipped",
    deploySkippedReason: null,
    deploySummary: null,
    telegramStatus: "skipped",
    telegramSkippedReason: null,
    errors: []
  };
}

function getRequestedCount(task: AgentTask) {
  const countMatch = /Requested count:\s*(\d+)/i.exec(task.instructions)
    ?? /(?:create|generate|создать)\s+(\d+)/i.exec(task.instructions)
    ?? /\b(\d+)\b/.exec(task.title);
  const requestedCount = countMatch ? Number(countMatch[1]) : undefined;

  return requestedCount && Number.isInteger(requestedCount) && requestedCount > 0 ? requestedCount : undefined;
}

function isDeployRequested(task: AgentTask) {
  return /Deploy requested:\s*true/i.test(task.instructions);
}

function generateProjects(targetFile: string, existingSlugs: ReadonlySet<string>, requestedCount?: number) {
  if (targetFile.endsWith("/calculators.json")) {
    return generateCalculatorMicroprojects(existingSlugs, requestedCount);
  }

  if (targetFile.endsWith("/document-generators.json")) {
    return generateDocumentMicroprojects(existingSlugs, requestedCount);
  }

  if (targetFile.endsWith("/checklists.json")) {
    return generateChecklistMicroprojects(existingSlugs, requestedCount);
  }

  if (targetFile.endsWith("/directories.json")) {
    return generatePdfProductMicroprojects(existingSlugs, requestedCount);
  }

  throw new Error(`Unsupported generate_microprojects target file: ${targetFile}`);
}

async function commitChangedFiles(files: string[], taskId: string) {
  const message = createCommitSummary(files, taskId);
  const commits: GithubCommitResult[] = [];

  for (const file of files) {
    const content = readFileSync(resolve(process.cwd(), normalizePath(file)), "utf8");
    const result = await createOrUpdateFile(file, content, message);

    commits.push({
      file,
      sha: result.commit.sha,
      url: result.commit.html_url
    });
  }

  return commits;
}

async function deliverTelegramReport(report: RunReport, config: AgentConfig, reportPath: string) {
  if (process.env.AGENT_SUPPRESS_RUN_TELEGRAM === "1") {
    report.telegramStatus = "skipped";
    report.telegramSkippedReason = "suppressed by caller";
    return;
  }

  if (!config.allowTelegramDelivery) {
    report.telegramStatus = "skipped";
    report.telegramSkippedReason = "allowTelegramDelivery=false";
    return;
  }

  const delivery = await sendTelegramMessage(formatAgentReportForTelegram({
    taskId: report.taskId,
    status: report.status,
    mode: report.mode,
    addedCount: report.addedCount,
    changedFiles: report.changedFiles,
    commitStatus: report.commitStatus,
    commitSkippedReason: report.commitSkippedReason,
    deployHookStatus: report.deployHookStatus,
    deploySkippedReason: report.deploySkippedReason,
    reportPath,
    errors: report.errors
  }));

  report.telegramStatus = delivery.status;
  report.telegramSkippedReason = delivery.reason ?? null;
}

function buildOutput(report: RunReport, reportPath: string) {
  return {
    ok: report.status === "completed",
    status: report.status,
    mode: report.mode,
    taskId: report.taskId,
    addedCount: report.addedCount,
    changedFiles: report.changedFiles,
    createdSlugs: report.createdSlugs,
    duplicateSlugs: report.duplicateSlugs,
    githubCommits: report.githubCommits,
    commitStatus: report.commitStatus,
    commitSkippedReason: report.commitSkippedReason,
    deployHookStatus: report.deployHookStatus,
    deploySkippedReason: report.deploySkippedReason,
    telegramStatus: report.telegramStatus,
    telegramSkippedReason: report.telegramSkippedReason,
    reportPath,
    errors: report.errors
  };
}

async function finishRun(report: RunReport, config: AgentConfig, exitCode: number) {
  const reportPath = writeReport(report);

  await deliverTelegramReport(report, config, reportPath);
  writeReport(report);

  console.log(sanitizeSecrets(JSON.stringify(buildOutput(report, reportPath), null, 2)));
  process.exitCode = exitCode;
}

async function run() {
  const cli = parseCliArgs(process.argv);
  const { config, configPath } = loadAgentConfig(cli.configPath);
  const parsedTask = taskSchema.safeParse(loadJson(cli.taskPath));

  if (!parsedTask.success) {
    const fallbackTask: AgentTask = {
      id: "invalid-task",
      title: "Invalid task JSON",
      type: "invalid",
      priority: "high",
      instructions: `Could not parse task at ${cli.taskPath}.`,
      targetFiles: ["unknown"],
      acceptanceCriteria: ["Task must be valid JSON."],
      createdAt: new Date().toISOString()
    };
    const report = buildInitialReport(fallbackTask, config.mode, configPath);

    report.status = "failed";
    report.errors = parsedTask.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    await finishRun(report, config, 1);
    return;
  }

  const task = parsedTask.data;
  const mode = cli.mode ?? task.mode ?? config.mode;
  const report = buildInitialReport(task, mode, configPath);

  try {
    const refusalReasons = assessTask(task, config);

    report.checks.push("Task JSON parsed and validated.");
    report.checks.push("Agent config parsed and validated.");

    if (refusalReasons.length > 0) {
      report.status = "refused";
      report.errors = refusalReasons;
      await finishRun(report, config, 1);
      return;
    }

    if (task.type !== "generate_microprojects") {
      report.status = "refused";
      report.errors = [`Unsupported task.type: ${task.type}`];
      await finishRun(report, config, 1);
      return;
    }

    if (mode === "commit") {
      if (config.mode !== "commit" || !config.allowCommit) {
        report.status = "refused";
        report.errors = ["Commit mode requires agent.config.local.json with mode=commit and allowCommit=true."];
        report.commitStatus = "skipped";
        report.commitSkippedReason = "commit not allowed by config";
        await finishRun(report, config, 1);
        return;
      }

      await getRepoInfo();
      report.checks.push("GitHub credentials and repository access checked.");
    }

    const normalizedTargetFile = normalizePath(task.targetFiles[0]);
    const beforeContent = readFileIfExists(normalizedTargetFile);
    const targetItems = readJsonArray(normalizedTargetFile);
    const targetExistingSlugs = targetItems.map(getSlug).filter((slug): slug is string => slug !== null);
    const targetDuplicateSlugs = findDuplicates(targetExistingSlugs);

    if (targetDuplicateSlugs.length > 0) {
      throw new Error(`Target file already contains duplicate slugs: ${targetDuplicateSlugs.join(", ")}`);
    }

    const slugScan = collectSlugScan("src/data/microprojects", config.allowedPaths);

    if (slugScan.duplicateSlugs.length > 0) {
      throw new Error(`Microproject data already contains duplicate slugs: ${slugScan.duplicateSlugs.join(", ")}`);
    }

    const generated = generateProjects(normalizedTargetFile, slugScan.slugs, getRequestedCount(task));
    const generatedProjects: GeneratedProjectBase[] = generated.projects;
    const availableSlugs = new Set([...slugScan.slugs, ...generatedProjects.map((project) => project.slug)]);
    const projects = repairRelatedItems(generatedProjects, availableSlugs);
    const nextItems = [...targetItems, ...projects];
    const allNextSlugs = [...slugScan.slugs, ...projects.map((project) => project.slug)];
    const duplicateSlugsAfterGeneration = findDuplicates(allNextSlugs);

    if (duplicateSlugsAfterGeneration.length > 0) {
      throw new Error(`Generated data would create duplicate slugs: ${duplicateSlugsAfterGeneration.join(", ")}`);
    }

    if (projects.length > 0) {
      writeJsonArray(normalizedTargetFile, nextItems);
    }

    const afterContent = readFileIfExists(normalizedTargetFile);
    const changedFiles = beforeContent !== afterContent ? [normalizedTargetFile] : [];
    const commitTargetErrors = validateCommitTargets(changedFiles, config);

    if (commitTargetErrors.length > 0) {
      throw new Error(commitTargetErrors.join("; "));
    }

    report.changedFiles = changedFiles;
    report.addedCount = projects.length;
    report.createdSlugs = projects.map((project) => project.slug);
    report.duplicateSlugs = generated.duplicateSlugs;
    report.checks.push("All target files are inside allowedPaths.");
    report.checks.push("Forbidden paths were not touched.");
    report.checks.push("Target JSON array parsed successfully.");
    report.checks.push("Generated slugs checked against all microproject files.");
    report.checks.push("relatedItems repaired against existing slugs.");

    const checks = runChecks({ stdio: "inherit" });

    for (const step of checks.steps) {
      if (step.ok) {
        report.checks.push(`Check passed: ${step.command}`);
      }
    }

    if (!checks.ok) {
      report.commitStatus = "skipped";
      report.commitSkippedReason = "checks failed";
      report.deployHookStatus = "skipped";
      report.deploySkippedReason = "commit not completed";
      throw new Error("Post-task lint/build checks failed; commit and deploy skipped.");
    }

    if (mode === "draft") {
      report.commitStatus = "skipped";
      report.commitSkippedReason = "mode=draft";
      report.deployHookStatus = "skipped";
      report.deploySkippedReason = "mode=draft";
      report.checks.push("Draft mode: GitHub commit skipped.");
    } else if (changedFiles.length === 0) {
      report.commitStatus = "skipped";
      report.commitSkippedReason = "no changed allowedPaths files";
      report.deployHookStatus = "skipped";
      report.deploySkippedReason = "commit not completed";
      report.checks.push("Commit mode: no changed allowedPaths files to commit.");
    } else {
      try {
        report.githubCommits = await commitChangedFiles(changedFiles, task.id);
        report.commitStatus = "success";
      } catch (error) {
        report.commitStatus = "failed";
        report.deployHookStatus = "skipped";
        report.deploySkippedReason = "commit failed";
        throw error;
      }

      report.checks.push("GitHub create/update completed for allowed files.");

      if (!isDeployRequested(task)) {
        report.deployHookStatus = "skipped";
        report.deploySkippedReason = "deploy not requested";
      } else if (!config.allowDeploy) {
        report.deployHookStatus = "skipped";
        report.deploySkippedReason = "allowDeploy=false";
      } else {
        const deployResult = await triggerBuildHook();

        report.deployHookStatus = deployResult.status;
        report.deploySkippedReason = deployResult.status === "skipped" ? deployResult.reason ?? null : null;
        report.deploySummary = createNetlifyDeploySummary(deployResult);
        report.checks.push(report.deploySummary);
      }
    }

    report.status = "completed";
    await finishRun(report, config, 0);
  } catch (error) {
    report.status = "failed";
    report.errors.push(error instanceof Error ? error.message : String(error));
    await finishRun(report, config, 1);
  }
}

run().catch((error) => {
  console.error(sanitizeSecrets(JSON.stringify({
    ok: false,
    status: "failed",
    errors: [error instanceof Error ? error.message : String(error)]
  }, null, 2)));
  process.exitCode = 1;
});
