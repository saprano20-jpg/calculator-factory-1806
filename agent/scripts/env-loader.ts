import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse as parseDotenv } from "dotenv";

const rootEnvPath = resolve(process.cwd(), ".env");
const agentEnvPath = resolve(process.cwd(), "agent/.env");
const initialEnv = { ...process.env };

function loadEnvFile(path: string) {
  if (!existsSync(path)) {
    return {};
  }

  return parseDotenv(readFileSync(path, "utf8"));
}

function firstNonEmpty(...values: Array<string | undefined>) {
  return values.find((value) => value !== undefined && value.length > 0) ?? "";
}

export function loadAgentEnv() {
  const agentEnv = loadEnvFile(agentEnvPath);
  const rootEnv = loadEnvFile(rootEnvPath);
  const mergedEnv = {
    ...agentEnv,
    ...rootEnv,
    ...Object.fromEntries(
      Object.entries(initialEnv).filter((entry): entry is [string, string] => {
        const value = entry[1];

        return value !== undefined && value.length > 0;
      })
    )
  };

  for (const [key, value] of Object.entries(mergedEnv)) {
    if (value.length > 0) {
      process.env[key] = value;
    }
  }

  return {
    rootEnvPath,
    agentEnvPath,
    loadedRootEnv: existsSync(rootEnvPath),
    loadedAgentEnv: existsSync(agentEnvPath),
    rootEnv,
    agentEnv
  };
}

export function getAgentEnvValue(name: string) {
  const loadedEnv = loadAgentEnv();

  return firstNonEmpty(initialEnv[name], loadedEnv.rootEnv[name], loadedEnv.agentEnv[name], process.env[name]);
}

export function hasAgentEnvValues(names: string[]) {
  return names.every((name) => getAgentEnvValue(name).length > 0);
}

loadAgentEnv();
