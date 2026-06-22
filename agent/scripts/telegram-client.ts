import { getAgentEnvValue } from "./env-loader";
import { sanitizeSecrets } from "./sanitize";

export type TelegramDeliveryResult = {
  status: "sent" | "skipped" | "failed";
  reason?: string;
};

type AgentReportLike = {
  taskId?: string;
  status?: string;
  mode?: string;
  addedCount?: number;
  changedFiles?: string[];
  commitStatus?: string;
  deployHookStatus?: string;
  telegramStatus?: string;
  commitSkippedReason?: string | null;
  deploySkippedReason?: string | null;
  reportPath?: string;
  errors?: string[];
};

export function validateTelegramEnv() {
  const botToken = getAgentEnvValue("TELEGRAM_BOT_TOKEN");
  const chatId = getAgentEnvValue("TELEGRAM_CHAT_ID");
  const missing = [
    ["TELEGRAM_BOT_TOKEN", botToken],
    ["TELEGRAM_CHAT_ID", chatId]
  ]
    .filter(([, value]) => value.length === 0)
    .map(([key]) => key);

  return {
    ok: missing.length === 0,
    botToken,
    chatId,
    missing
  };
}

export function formatAgentReportForTelegram(report: AgentReportLike) {
  const changedFiles = report.changedFiles && report.changedFiles.length > 0 ? report.changedFiles.join(", ") : "none";
  const errors = report.errors && report.errors.length > 0 ? report.errors.join("; ") : "none";

  return sanitizeSecrets([
    `AI Agent: ${report.status ?? "unknown"}`,
    `Task: ${report.taskId ?? "unknown"}`,
    `Mode: ${report.mode ?? "draft"}`,
    `Added: ${report.addedCount ?? 0}`,
    `Changed files: ${changedFiles}`,
    `Commit: ${report.commitStatus ?? "skipped"}${report.commitSkippedReason ? ` (${report.commitSkippedReason})` : ""}`,
    `Deploy: ${report.deployHookStatus ?? "skipped"}${report.deploySkippedReason ? ` (${report.deploySkippedReason})` : ""}`,
    `Report: ${report.reportPath ?? "not available"}`,
    `Errors: ${errors}`
  ].join("\n"));
}

export async function sendTelegramMessage(text: string): Promise<TelegramDeliveryResult> {
  const env = validateTelegramEnv();
  const safeText = sanitizeSecrets(text);

  if (!env.ok) {
    const reason = `Telegram delivery skipped. Missing: ${env.missing.join(", ")}`;

    console.log(reason);

    return {
      status: "skipped",
      reason
    };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${env.botToken}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chat_id: env.chatId,
        text: safeText,
        disable_web_page_preview: true
      })
    });

    if (!response.ok) {
      return {
        status: "failed",
        reason: `Telegram API returned HTTP ${response.status}.`
      };
    }

    return {
      status: "sent"
    };
  } catch (error) {
    return {
      status: "failed",
      reason: error instanceof Error ? error.message : String(error)
    };
  }
}
