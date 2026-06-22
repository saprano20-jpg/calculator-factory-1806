import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { z } from "zod";
import { getAgentEnvValue, hasAgentEnvValues } from "./env-loader";
import { parseTelegramCommand, telegramCommandLimits } from "./telegram-command-parser";
import { sanitizeSecrets } from "./sanitize";
import { sendTelegramMessage, validateTelegramEnv } from "./telegram-client";
import {
  generateCalculatorMicroprojects,
  generateChecklistMicroprojects,
  generateDocumentMicroprojects,
  generatePdfProductMicroprojects,
  repairRelatedItems
} from "./generators/microproject-generator";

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

type AgentConfig = z.infer<typeof configSchema>;
type GeneratedProjectBase = {
  slug: string;
  relatedItems: string[];
};

const defaultConfigPath = "agent/agent.config.example.json";
const localConfigPath = "agent/agent.config.local.json";

function loadJson(path: string): unknown {
  return JSON.parse(readFileSync(resolve(process.cwd(), path), "utf8"));
}

function loadConfig() {
  const configPath = existsSync(resolve(process.cwd(), localConfigPath)) ? localConfigPath : defaultConfigPath;

  return {
    configPath,
    config: configSchema.parse(loadJson(configPath))
  };
}

function getCommandText(argv: string[]) {
  const base64Arg = argv.find((arg) => arg.startsWith("--base64="));

  if (base64Arg) {
    return Buffer.from(base64Arg.slice("--base64=".length), "base64").toString("utf8");
  }

  return argv.slice(2).join(" ").trim();
}

function getGeneratedTaskPath(taskId: string) {
  const safeTaskId = taskId.replace(/[^a-zA-Z0-9._-]/g, "-");

  return resolve(process.cwd(), "agent/tasks/generated", `${safeTaskId}.json`);
}

function getTsxCommand() {
  return process.platform === "win32" ? "node_modules\\.bin\\tsx.cmd" : "node_modules/.bin/tsx";
}

function runAgent(taskPath: string, mode: "draft" | "commit") {
  const command = process.platform === "win32"
    ? `${getTsxCommand()} agent/scripts/agent-run.ts "${taskPath}" --mode=${mode}`
    : `${getTsxCommand()} agent/scripts/agent-run.ts ${JSON.stringify(taskPath)} --mode=${mode}`;
  const result = process.platform === "win32"
    ? spawnSync(command, {
        cwd: process.cwd(),
        encoding: "utf8",
        env: {
          ...process.env,
          AGENT_SUPPRESS_RUN_TELEGRAM: "1"
        },
        shell: true
      })
    : spawnSync(getTsxCommand(), ["agent/scripts/agent-run.ts", taskPath, `--mode=${mode}`], {
        cwd: process.cwd(),
        encoding: "utf8",
        env: {
          ...process.env,
          AGENT_SUPPRESS_RUN_TELEGRAM: "1"
        },
        shell: false
      });

  return {
    ok: result.status === 0,
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? ""
  };
}

function runSiteCloner(profile: string, siteName: string, confirmed: boolean) {
  const args = ["agent/scripts/site-cloner.ts", profile, "--name", siteName];

  if (confirmed) {
    args.push("--confirm");
  }

  const command = process.platform === "win32"
    ? `${getTsxCommand()} ${args.map((arg) => `"${arg}"`).join(" ")}`
    : "";
  const result = process.platform === "win32"
    ? spawnSync(command, {
        cwd: process.cwd(),
        encoding: "utf8",
        shell: true
      })
    : spawnSync(getTsxCommand(), args, {
        cwd: process.cwd(),
        encoding: "utf8",
        shell: false
      });

  return {
    ok: result.status === 0,
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? ""
  };
}

function parseLastJsonObject(output: string): Record<string, unknown> | null {
  const trimmed = output.trim();

  if (!trimmed.endsWith("}")) {
    return null;
  }

  for (let index = trimmed.lastIndexOf("{"); index >= 0; index = trimmed.lastIndexOf("{", index - 1)) {
    try {
      const parsed = JSON.parse(trimmed.slice(index));

      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      continue;
    }
  }

  return null;
}

function countJsonFiles(path: string) {
  const absolutePath = resolve(process.cwd(), path);

  if (!existsSync(absolutePath)) {
    return 0;
  }

  return readdirSync(absolutePath).filter((file) => file.endsWith(".json")).length;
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

function isAllowedPath(path: string, allowedPaths: string[]) {
  const normalized = normalizePath(path);

  return allowedPaths
    .map(normalizePath)
    .some((allowedPath) => normalized === allowedPath || normalized.startsWith(`${allowedPath}/`));
}

function readJsonArray(path: string): unknown[] {
  const absolutePath = resolve(process.cwd(), normalizePath(path));

  if (!existsSync(absolutePath)) {
    return [];
  }

  const parsed = JSON.parse(readFileSync(absolutePath, "utf8"));

  if (!Array.isArray(parsed)) {
    throw new Error(`Target file must contain a JSON array: ${path}`);
  }

  return parsed;
}

function getSlug(item: unknown) {
  if (typeof item !== "object" || item === null || Array.isArray(item)) {
    return null;
  }

  const slug = (item as Record<string, unknown>).slug;

  return typeof slug === "string" ? slug : null;
}

function collectMicroprojectSlugs(config: AgentConfig) {
  const basePath = "src/data/microprojects";

  if (!isAllowedPath(basePath, config.allowedPaths)) {
    throw new Error(`Slug scan path is outside allowedPaths: ${basePath}`);
  }

  const slugs: string[] = [];
  const absoluteBasePath = resolve(process.cwd(), basePath);

  for (const fileName of readdirSync(absoluteBasePath)) {
    if (!fileName.endsWith(".json")) {
      continue;
    }

    for (const item of readJsonArray(`${basePath}/${fileName}`)) {
      const slug = getSlug(item);

      if (slug) {
        slugs.push(slug);
      }
    }
  }

  return new Set(slugs);
}

function getRequestedCount(instructions: string) {
  const match = /Requested count:\s*(\d+)/i.exec(instructions);

  return match ? Number(match[1]) : undefined;
}

function generatePreviewProjects(targetFile: string, existingSlugs: ReadonlySet<string>, count?: number) {
  if (targetFile.endsWith("/calculators.json")) {
    return generateCalculatorMicroprojects(existingSlugs, count);
  }

  if (targetFile.endsWith("/document-generators.json")) {
    return generateDocumentMicroprojects(existingSlugs, count);
  }

  if (targetFile.endsWith("/checklists.json")) {
    return generateChecklistMicroprojects(existingSlugs, count);
  }

  if (targetFile.endsWith("/directories.json")) {
    return generatePdfProductMicroprojects(existingSlugs, count);
  }

  throw new Error(`Unsupported preview target file: ${targetFile}`);
}

function renderStatus(config: AgentConfig, configPath: string) {
  const githubEnvPresent = hasAgentEnvValues(["GITHUB_TOKEN", "GITHUB_OWNER", "GITHUB_BRANCH"]);
  const netlifyHookPresent = getAgentEnvValue("NETLIFY_BUILD_HOOK_URL").length > 0;
  const netlifyApiEnvPresent = getAgentEnvValue("NETLIFY_AUTH_TOKEN").length > 0;
  const telegramEnvPresent = validateTelegramEnv().ok;

  return [
    "AI Developer Agent status",
    `Mode: ${config.mode}`,
    `allowCommit: ${config.allowCommit}`,
    `allowDeploy: ${config.allowDeploy}`,
    `allowTelegramDelivery: ${config.allowTelegramDelivery}`,
    `GitHub env present: ${githubEnvPresent ? "yes" : "no"}`,
    `Netlify hook present: ${netlifyHookPresent ? "yes" : "no"}`,
    `Netlify API env present: ${netlifyApiEnvPresent ? "yes" : "no"}`,
    `Telegram env present: ${telegramEnvPresent ? "yes" : "no"}`,
    `Config: ${configPath}`,
    `allowedPaths: ${config.allowedPaths.join(", ")}`,
    `Generated task files: ${countJsonFiles("agent/tasks/generated")}`,
    `Supported generate types: ${telegramCommandLimits.allowedGenerateTypes.join(", ")}`,
    `Supported clone profiles: ${telegramCommandLimits.allowedCloneProfiles.join(", ")}`,
    `Max count per run: ${telegramCommandLimits.maxCountPerRun}`,
    `Netlify deploy: ${config.allowDeploy ? "enabled after commit" : "disabled"}`,
    `Telegram delivery: ${config.allowTelegramDelivery ? "enabled" : "disabled"}`
  ].join("\n");
}

function renderAgentRunReport(runResult: ReturnType<typeof runAgent>, taskPath: string) {
  const parsed = parseLastJsonObject(runResult.stdout);
  const status = parsed?.status ? String(parsed.status) : (runResult.ok ? "completed" : "failed");
  const mode = parsed?.mode ? String(parsed.mode) : "unknown";
  const addedCount = typeof parsed?.addedCount === "number" ? parsed.addedCount : 0;
  const changedFiles = Array.isArray(parsed?.changedFiles) ? parsed.changedFiles.map(String) : [];
  const reportPath = parsed?.reportPath ? String(parsed.reportPath) : "not available";
  const commitSkippedReason = parsed?.commitSkippedReason ? String(parsed.commitSkippedReason) : "none";
  const commitStatus = parsed?.commitStatus ? String(parsed.commitStatus) : "skipped";
  const deployHookStatus = parsed?.deployHookStatus ? String(parsed.deployHookStatus) : "skipped";
  const telegramStatus = parsed?.telegramStatus ? String(parsed.telegramStatus) : "skipped";
  const errors = Array.isArray(parsed?.errors) ? parsed.errors.map(String) : [];

  return [
    `Agent task ${status}`,
    `Mode: ${mode}`,
    `Task file: ${taskPath}`,
    `Added objects: ${addedCount}`,
    `Changed files: ${changedFiles.length > 0 ? changedFiles.join(", ") : "none"}`,
    `Commit: ${commitStatus}${commitSkippedReason !== "none" ? ` (${commitSkippedReason})` : ""}`,
    `Deploy: ${deployHookStatus}`,
    `Agent-run Telegram: ${telegramStatus}`,
    `Report: ${reportPath}`,
    errors.length > 0 ? `Errors: ${errors.join("; ")}` : "Errors: none"
  ].join("\n");
}

function renderPreviewReport(task: NonNullable<ReturnType<typeof parseTelegramCommand>["task"]>, config: AgentConfig, taskPath: string) {
  const targetFile = normalizePath(task.targetFiles[0]);

  if (!isAllowedPath(targetFile, config.allowedPaths)) {
    throw new Error(`Preview target is outside allowedPaths: ${targetFile}`);
  }

  const existingSlugs = collectMicroprojectSlugs(config);
  const generated = generatePreviewProjects(targetFile, existingSlugs, getRequestedCount(task.instructions));
  const generatedProjects = generated.projects as GeneratedProjectBase[];
  const availableSlugs = new Set([...existingSlugs, ...generatedProjects.map((project) => project.slug)]);
  const repairedProjects = repairRelatedItems(generatedProjects, availableSlugs);
  const slugs = repairedProjects.map((project) => project.slug);

  return [
    "Agent preview completed",
    "Mode: draft",
    `Task file: ${taskPath}`,
    `Target file: ${targetFile}`,
    `Would add objects: ${slugs.length}`,
    `Would create slugs: ${slugs.length > 0 ? slugs.join(", ") : "none"}`,
    `Duplicate slugs skipped: ${generated.duplicateSlugs.length > 0 ? generated.duplicateSlugs.join(", ") : "none"}`,
    "Changed files: none",
    "Commit: skipped (preview mode)",
    "Deploy: skipped (preview mode)"
  ].join("\n");
}

async function maybeSendTelegram(config: AgentConfig, text: string) {
  if (!config.allowTelegramDelivery) {
    return "Telegram delivery: skipped (allowTelegramDelivery=false)";
  }

  const delivery = await sendTelegramMessage(sanitizeSecrets(text));

  return `Telegram delivery: ${delivery.status}${delivery.reason ? ` (${delivery.reason})` : ""}`;
}

async function main() {
  const commandText = getCommandText(process.argv);
  const { config, configPath } = loadConfig();
  const parsedCommand = parseTelegramCommand(commandText, config);

  if (parsedCommand.errors.length > 0) {
    const deliveryStatus = await maybeSendTelegram(config, parsedCommand.humanReadableSummary);

    console.log(sanitizeSecrets([parsedCommand.humanReadableSummary, deliveryStatus].join("\n")));
    return;
  }

  if (parsedCommand.command === "status") {
    const statusText = renderStatus(config, configPath);
    const deliveryStatus = await maybeSendTelegram(config, statusText);

    console.log(sanitizeSecrets([statusText, deliveryStatus].join("\n")));
    return;
  }

  if (parsedCommand.command === "clone-site") {
    if (!parsedCommand.cloneSite) {
      const message = "Rejected: no clone-site request generated.";
      const deliveryStatus = await maybeSendTelegram(config, message);

      console.log(sanitizeSecrets([message, deliveryStatus].join("\n")));
      return;
    }

    const cloneResult = runSiteCloner(
      parsedCommand.cloneSite.profile,
      parsedCommand.cloneSite.siteName,
      parsedCommand.cloneSite.confirmed
    );
    const summary = [
      parsedCommand.humanReadableSummary,
      cloneResult.stdout.trim(),
      cloneResult.stderr.trim()
    ]
      .filter(Boolean)
      .join("\n\n");
    const deliveryStatus = await maybeSendTelegram(config, summary);

    console.log([
      summary,
      deliveryStatus
    ].map(sanitizeSecrets).join("\n\n"));

    if (!cloneResult.ok) {
      process.exitCode = cloneResult.status ?? 1;
    }

    return;
  }

  if (!parsedCommand.task) {
    const message = "Rejected: no task generated.";
    const deliveryStatus = await maybeSendTelegram(config, message);

    console.log(sanitizeSecrets([message, deliveryStatus].join("\n")));
    return;
  }

  const taskPath = getGeneratedTaskPath(parsedCommand.task.id);

  mkdirSync(dirname(taskPath), { recursive: true });
  writeFileSync(taskPath, `${JSON.stringify(parsedCommand.task, null, 2)}\n`, "utf8");

  const relativeTaskPath = taskPath.replace(process.cwd(), "").replace(/^[/\\]/, "").replace(/\\/g, "/");

  if (parsedCommand.command === "preview") {
    const summary = [
      parsedCommand.humanReadableSummary,
      renderPreviewReport(parsedCommand.task, config, relativeTaskPath)
    ].join("\n\n");
    const deliveryStatus = await maybeSendTelegram(config, summary);

    console.log(sanitizeSecrets([
      summary,
      deliveryStatus
    ].join("\n\n")));
    return;
  }

  const runResult = runAgent(relativeTaskPath, parsedCommand.mode);
  const summary = [
    parsedCommand.humanReadableSummary,
    renderAgentRunReport(runResult, relativeTaskPath)
  ].join("\n\n");
  const deliveryStatus = await maybeSendTelegram(config, summary);

  console.log([
    summary,
    deliveryStatus
  ].map(sanitizeSecrets).join("\n\n"));

  if (!runResult.ok) {
    process.exitCode = runResult.status ?? 1;
  }
}

main().catch((error) => {
  console.error(sanitizeSecrets(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});
