import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadAgentEnv } from "./env-loader";

const sensitiveKeyPattern = /(TOKEN|SECRET|PASSWORD|API_KEY|WEBHOOK|HOOK|BUILD_HOOK|CHAT_ID)/i;
const configFiles = ["agent/agent.config.local.json"];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function collectConfigSecrets(): Array<[string, string]> {
  const secrets: Array<[string, string]> = [];

  for (const path of configFiles) {
    const absolutePath = resolve(process.cwd(), path);

    if (!existsSync(absolutePath)) {
      continue;
    }

    try {
      const parsed = JSON.parse(readFileSync(absolutePath, "utf8")) as Record<string, unknown>;

      for (const key of ["netlifyBuildHookUrl", "telegramChatId"]) {
        const value = parsed[key];

        if (typeof value === "string" && value.length > 0) {
          secrets.push([key, value]);
        }
      }
    } catch {
      continue;
    }
  }

  return secrets;
}

function collectKnownSecrets(): Array<[string, string]> {
  const secrets: Array<[string, string]> = [];
  const agentEnv = loadAgentEnv();

  for (const envFile of [agentEnv.agentEnv, agentEnv.rootEnv]) {
    for (const [key, value] of Object.entries(envFile)) {
      if (sensitiveKeyPattern.test(key)) {
        secrets.push([key, value]);
      }
    }
  }

  for (const [key, value] of Object.entries(process.env)) {
    if (value && sensitiveKeyPattern.test(key)) {
      secrets.push([key, value]);
    }
  }

  secrets.push(...collectConfigSecrets());

  return secrets
    .filter(([, value]) => value.length >= 4)
    .sort((a, b) => b[1].length - a[1].length);
}

export function sanitizeSecrets(text: string): string {
  let safeText = text;

  for (const [key, value] of collectKnownSecrets()) {
    safeText = safeText.replace(new RegExp(escapeRegExp(value), "g"), `[REDACTED:${key}]`);
  }

  return safeText
    .replace(/https:\/\/api\.netlify\.com\/build_hooks\/[A-Za-z0-9_-]+/g, "[REDACTED:NETLIFY_BUILD_HOOK_URL]")
    .replace(/\bgithub_pat_[A-Za-z0-9_]{20,}\b/g, "[REDACTED:GITHUB_TOKEN]")
    .replace(/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/g, "[REDACTED:GITHUB_TOKEN]")
    .replace(/\b\d{6,}:[A-Za-z0-9_-]{20,}\b/g, "[REDACTED:TELEGRAM_BOT_TOKEN]")
    .replace(/([?&](?:token|key|secret|hook|webhook)=)[^&\s]+/gi, "$1[REDACTED]");
}
