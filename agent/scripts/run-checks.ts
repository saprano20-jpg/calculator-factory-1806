import { spawnSync } from "node:child_process";

export type CheckStepResult = {
  command: string;
  ok: boolean;
  status: number | null;
  signal: NodeJS.Signals | null;
  error?: string;
};

export type ChecksResult = {
  ok: boolean;
  steps: CheckStepResult[];
};

function getNpmCommand() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

function runNpmScript(scriptName: string, cwd: string, stdio: "inherit" | "pipe"): CheckStepResult {
  const command = `${getNpmCommand()} run ${scriptName}`;
  const result = process.platform === "win32"
    ? spawnSync(command, {
        cwd,
        encoding: "utf8",
        shell: true,
        stdio
      })
    : spawnSync(getNpmCommand(), ["run", scriptName], {
        cwd,
        encoding: "utf8",
        shell: false,
        stdio
      });

  return {
    command,
    ok: result.status === 0,
    status: result.status,
    signal: result.signal,
    error: result.error?.message
  };
}

export function runChecks(options: { cwd?: string; stdio?: "inherit" | "pipe" } = {}): ChecksResult {
  const cwd = options.cwd ?? process.cwd();
  const stdio = options.stdio ?? "inherit";
  const steps = [
    runNpmScript("lint", cwd, stdio),
    runNpmScript("build", cwd, stdio)
  ];

  return {
    ok: steps.every((step) => step.ok),
    steps
  };
}

function isDirectRun() {
  return process.argv[1]?.replace(/\\/g, "/").endsWith("agent/scripts/run-checks.ts") ?? false;
}

if (isDirectRun()) {
  const result = runChecks();

  console.log(JSON.stringify(result, null, 2));

  if (!result.ok) {
    process.exitCode = 1;
  }
}
