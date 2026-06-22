import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

const forbiddenPathParts = [
  ".git",
  "node_modules"
];

const forbiddenExactFiles = [
  ".env",
  "package-lock.json"
];

const configSchema = z.object({
  githubOwner: z.string().min(1),
  githubRepo: z.string().min(1),
  githubBranch: z.string().min(1),
  netlifyBuildHookUrl: z.string().min(1),
  telegramChatId: z.string().min(1),
  allowedPaths: z.array(z.string().min(1)).min(1),
  maxFilesPerRun: z.number().int().positive(),
  mode: z.enum(["draft", "commit"]).default("draft"),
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
  mode: z.enum(["draft", "commit"]).optional()
}).strict();

type AgentConfig = z.infer<typeof configSchema>;
type AgentTask = z.infer<typeof taskSchema>;

function loadJson(path: string): unknown {
  return JSON.parse(readFileSync(resolve(process.cwd(), path), "utf8"));
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/+$/, "");
}

function isForbiddenPath(path: string): boolean {
  const normalized = normalizePath(path);
  const fileName = normalized.split("/").at(-1) ?? normalized;

  return forbiddenExactFiles.includes(fileName)
    || fileName.startsWith(".env")
    || forbiddenPathParts.some((part) => normalized === part || normalized.startsWith(`${part}/`) || normalized.includes(`/${part}/`));
}

function isAllowedPath(path: string, allowedPaths: string[]): boolean {
  const normalized = normalizePath(path);
  return allowedPaths
    .map(normalizePath)
    .some((allowedPath) => normalized === allowedPath || normalized.startsWith(`${allowedPath}/`));
}

function assessTask(task: AgentTask, config: AgentConfig): string[] {
  const reasons: string[] = [];

  if (task.acceptanceCriteria.length === 0) {
    reasons.push("Task must include at least one acceptance criterion.");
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
    "переписать архитектуру"
  ];
  const instructions = task.instructions.toLowerCase();

  if (broadSignals.some((signal) => instructions.includes(signal))) {
    reasons.push("Task appears too broad and needs a narrower scope.");
  }

  return reasons;
}

function buildPlan(task: AgentTask, config: AgentConfig) {
  const refusalReasons = assessTask(task, config);

  if (refusalReasons.length > 0) {
    return {
      ok: false,
      status: "refused",
      mode: config.mode,
      taskId: task.id,
      title: task.title,
      refusalReasons,
      clarificationQuestions: [
        "Какие конкретные файлы можно менять?",
        "Какие критерии приемки должны считаться обязательными?",
        "Нужно ли оставить выполнение в draft-режиме?"
      ]
    };
  }

  return {
    ok: true,
    status: "planned",
    mode: config.mode,
    taskId: task.id,
    title: task.title,
    goal: task.instructions,
    allowedPaths: config.allowedPaths,
    targetFiles: task.targetFiles,
    patchPlan: task.targetFiles.map((targetFile) => ({
      file: targetFile,
      action: "draft-update",
      summary: "Inspect existing JSON structure and append new microproject records without changing application architecture."
    })),
    checks: [
      "Validate task JSON against agent/task.schema.json.",
      "Confirm every target file is inside allowedPaths.",
      "Keep package-lock.json, .env files, node_modules and .git untouched.",
      "Run npm.cmd run lint and npm.cmd run build after committed project edits."
    ],
    risks: [
      "Duplicate microproject slugs can break catalog uniqueness.",
      "Invalid JSON can fail build/typecheck.",
      "Content additions should preserve existing schema shape."
    ],
    telegramReport: [
      `Task ${task.id}: ${task.title}`,
      `Mode: ${config.mode}`,
      `Targets: ${task.targetFiles.join(", ")}`,
      "Dry-run only: no files committed and no deploy triggered."
    ].join("\n")
  };
}

const config = configSchema.parse(loadJson("agent/agent.config.example.json"));
const task = taskSchema.parse(loadJson("agent/tasks/example-task.json"));
const plan = buildPlan(task, config);

console.log(JSON.stringify(plan, null, 2));
