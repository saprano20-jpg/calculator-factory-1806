import { z } from "zod";

const allowedGenerateTypes = ["calculators", "documents", "checklists", "pdf-products"] as const;
const allowedCloneProfiles = ["calculators", "documents", "checklists", "construction", "business"] as const;
const modeSchema = z.enum(["draft", "commit"]);
const maxCountPerRun = 50;

export type TelegramGenerateType = typeof allowedGenerateTypes[number];
export type TelegramCloneProfile = typeof allowedCloneProfiles[number];
export type TelegramCommand = "status" | "generate" | "preview" | "clone-site" | "unknown";
export type TelegramMode = z.infer<typeof modeSchema>;

export type TelegramParserConfig = {
  mode?: TelegramMode;
  allowCommit?: boolean;
  allowDeploy?: boolean;
};

export type TelegramTask = {
  id: string;
  title: string;
  type: "generate_microprojects";
  priority: "low" | "medium" | "high";
  instructions: string;
  targetFiles: string[];
  acceptanceCriteria: string[];
  createdAt: string;
  mode?: TelegramMode;
};

export type TelegramCloneSiteRequest = {
  profile: TelegramCloneProfile;
  siteName: string;
  confirmed: boolean;
};

export type TelegramCommandParseResult = {
  command: TelegramCommand;
  task: TelegramTask | null;
  cloneSite: TelegramCloneSiteRequest | null;
  mode: TelegramMode;
  errors: string[];
  humanReadableSummary: string;
};

function normalizeToken(token: string) {
  if (token.startsWith("–") || token.startsWith("—")) {
    return `--${token.slice(1).replace(/^-/, "")}`;
  }

  return token;
}

function tokenize(commandText: string) {
  return commandText.trim().split(/\s+/).filter(Boolean).map(normalizeToken);
}

function normalizeType(type: string): TelegramGenerateType | null {
  return allowedGenerateTypes.includes(type as TelegramGenerateType)
    ? type as TelegramGenerateType
    : null;
}

function normalizeCloneProfile(profile: string): TelegramCloneProfile | null {
  return allowedCloneProfiles.includes(profile as TelegramCloneProfile)
    ? profile as TelegramCloneProfile
    : null;
}

function getTargetFile(type: TelegramGenerateType) {
  const targetFiles: Record<TelegramGenerateType, string> = {
    calculators: "src/data/microprojects/calculators.json",
    documents: "src/data/microprojects/document-generators.json",
    checklists: "src/data/microprojects/checklists.json",
    "pdf-products": "src/data/microprojects/directories.json"
  };

  return targetFiles[type];
}

function getHumanType(type: TelegramGenerateType) {
  const labels: Record<TelegramGenerateType, string> = {
    calculators: "calculator microprojects",
    documents: "document generator microprojects",
    checklists: "checklist microprojects",
    "pdf-products": "PDF product microprojects"
  };

  return labels[type];
}

function createTask(type: TelegramGenerateType, count: number, mode: TelegramMode, deployRequested: boolean): TelegramTask {
  const timestamp = new Date().toISOString();
  const safeTimestamp = timestamp.replace(/[:.]/g, "-");
  const humanType = getHumanType(type);

  return {
    id: `telegram-${type}-${count}-${safeTimestamp}`,
    title: `Generate ${count} ${humanType}`,
    type: "generate_microprojects",
    priority: "medium",
    instructions: [
      `Create ${count} new ${humanType} for MicroProject Factory.`,
      `Requested count: ${count}.`,
      `Commit requested: ${mode === "commit" ? "true" : "false"}.`,
      `Deploy requested: ${deployRequested ? "true" : "false"}.`,
      "Do not change application architecture, routes, secrets, package-lock.json, node_modules, .git or files outside allowedPaths.",
      "Do not expose tokens, webhook URLs, build hook URLs, or other secrets in reports."
    ].join(" "),
    targetFiles: [
      getTargetFile(type)
    ],
    acceptanceCriteria: [
      `Created up to ${count} new ${humanType}.`,
      "Every generated object has a unique slug.",
      "Changes are limited to the target microproject JSON file and agent reports.",
      "relatedItems point only to existing slugs after automatic repair.",
      "Commit mode runs lint and build before GitHub write."
    ],
    createdAt: timestamp,
    mode
  };
}

function reject(command: TelegramCommand, errors: string[], mode: TelegramMode): TelegramCommandParseResult {
  return {
    command,
    task: null,
    cloneSite: null,
    mode,
    errors,
    humanReadableSummary: `Rejected: ${errors.join("; ")}`
  };
}

function parseCloneSiteCommand(tokens: string[], mode: TelegramMode): TelegramCommandParseResult {
  const profile = normalizeCloneProfile(tokens[2] ?? "");
  const flags = tokens.slice(3);
  const errors: string[] = [];
  let siteName = "";
  let confirmed = false;

  if (!profile) {
    errors.push(`Unsupported clone profile. Allowed profiles: ${allowedCloneProfiles.join(", ")}.`);
  }

  for (let index = 0; index < flags.length; index += 1) {
    const flag = flags[index];

    if (flag === "--confirm") {
      confirmed = true;
      continue;
    }

    if (flag === "--name") {
      siteName = flags[index + 1] ?? "";
      index += 1;
      continue;
    }

    errors.push(`Unsupported clone flag: ${flag}.`);
  }

  if (siteName.length === 0) {
    errors.push("--name is required for clone-site.");
  } else if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(siteName)) {
    errors.push("--name must use lowercase letters, numbers and hyphens only.");
  }

  if (errors.length > 0 || !profile) {
    return reject("clone-site", errors, mode);
  }

  return {
    command: "clone-site",
    task: null,
    cloneSite: {
      profile,
      siteName,
      confirmed
    },
    mode,
    errors: [],
    humanReadableSummary: [
      `${confirmed ? "Clone" : "Preview clone"} site profile ${profile}.`,
      `Name: ${siteName}.`,
      `Confirm: ${confirmed ? "yes" : "no"}.`
    ].join(" ")
  };
}

export function parseTelegramCommand(commandText: string, config: TelegramParserConfig = {}): TelegramCommandParseResult {
  const tokens = tokenize(commandText);
  const defaultMode: TelegramMode = "draft";

  if (tokens.length === 0 || tokens[0] !== "/agent") {
    return reject("unknown", ["Command must start with /agent."], defaultMode);
  }

  if (tokens[1] === "status" && tokens.length === 2) {
    return {
      command: "status",
      task: null,
      cloneSite: null,
      mode: defaultMode,
      errors: [],
      humanReadableSummary: "Agent status requested."
    };
  }

  const action = tokens[1];

  if (action === "clone-site") {
    return parseCloneSiteCommand(tokens, defaultMode);
  }

  if (action !== "generate" && action !== "preview") {
    return reject("unknown", ["Supported commands are /agent status, /agent preview <type> <count>, /agent generate <type> <count> [--commit --confirm] [--deploy], and /agent clone-site <profile> --name <site-name> [--confirm]."], defaultMode);
  }

  const type = normalizeType(tokens[2] ?? "");
  const rawCount = tokens[3] ?? "";
  const flags = tokens.slice(4);
  const errors: string[] = [];

  if (!type) {
    errors.push(`Unsupported generate type. Allowed types: ${allowedGenerateTypes.join(", ")}.`);
  }

  const count = Number(rawCount);

  if (!Number.isInteger(count) || count < 1) {
    errors.push("Count must be a positive integer.");
  } else if (count > maxCountPerRun) {
    errors.push(`Count must be <= ${maxCountPerRun}.`);
  }

  const supportedFlags = ["--commit", "--confirm", "--deploy"];
  const unknownFlags = flags.filter((flag) => !supportedFlags.includes(flag));

  if (unknownFlags.length > 0) {
    errors.push(`Unsupported flags: ${unknownFlags.join(", ")}.`);
  }

  const wantsCommit = flags.includes("--commit");
  const wantsConfirm = flags.includes("--confirm");
  const wantsDeploy = flags.includes("--deploy");
  let mode: TelegramMode = defaultMode;

  if (action === "preview" && flags.length > 0) {
    errors.push("Preview does not accept --commit, --deploy, or --confirm.");
  }

  if (action === "generate" && wantsCommit) {
    if (!wantsConfirm) {
      errors.push("--commit requires --confirm.");
    } else if (!config.allowCommit || config.mode !== "commit") {
      errors.push("--commit requires config mode=commit and allowCommit=true.");
    } else {
      mode = "commit";
    }
  }

  if (action === "generate" && wantsDeploy) {
    if (!wantsCommit || !wantsConfirm) {
      errors.push("--deploy requires --commit and --confirm.");
    }

    if (!config.allowDeploy) {
      errors.push("--deploy requires allowDeploy=true in config.");
    }
  }

  if (errors.length > 0 || !type) {
    return reject(action === "preview" ? "preview" : "generate", errors, mode);
  }

  const task = createTask(type, count, mode, action === "generate" && wantsDeploy);

  return {
    command: action,
    task,
    cloneSite: null,
    mode,
    errors: [],
    humanReadableSummary: [
      `${action === "preview" ? "Preview" : "Generate"} ${count} ${type}.`,
      `Mode: ${mode}.`,
      `Deploy requested: ${action === "generate" && wantsDeploy ? "yes" : "no"}.`,
      `Target: ${task.targetFiles[0]}.`
    ].join(" ")
  };
}

export const telegramCommandLimits = {
  maxCountPerRun,
  allowedGenerateTypes: [...allowedGenerateTypes],
  allowedCloneProfiles: [...allowedCloneProfiles]
};
