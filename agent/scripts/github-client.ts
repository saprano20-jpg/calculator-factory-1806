import { spawnSync } from "node:child_process";
import { getAgentEnvValue } from "./env-loader";
import { sanitizeSecrets } from "./sanitize";

type GithubEnv = {
  token: string;
  owner: string;
  repo: string;
  branch: string;
};

type GithubContentResponse = {
  path: string;
  sha: string;
  content: string;
  encoding: string;
};

type GithubFileUpdateResponse = {
  content: {
    path: string;
    sha: string;
  };
  commit: {
    sha: string;
    html_url: string;
  };
};

type GithubRepoResponse = {
  name: string;
  full_name: string;
  default_branch: string;
  private: boolean;
  html_url: string;
};

type GithubCreateRepoResponse = GithubRepoResponse & {
  clone_url: string;
  ssh_url: string;
};

export class GithubApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
  }
}

function getGithubEnv(options: { requireRepo?: boolean } = {}): GithubEnv {
  const requireRepo = options.requireRepo ?? true;
  const token = getAgentEnvValue("GITHUB_TOKEN");
  const owner = getAgentEnvValue("GITHUB_OWNER");
  const repo = getAgentEnvValue("GITHUB_REPO");
  const branch = getAgentEnvValue("GITHUB_BRANCH") || "main";
  const requiredValues = [
    ["GITHUB_TOKEN", token],
    ["GITHUB_OWNER", owner],
    ["GITHUB_BRANCH", branch]
  ];

  if (requireRepo) {
    requiredValues.push(["GITHUB_REPO", repo]);
  }

  const missing = requiredValues
    .filter(([, value]) => value.length === 0)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing GitHub environment variables: ${missing.join(", ")}`);
  }

  return {
    token,
    owner,
    repo,
    branch
  };
}

function encodePath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}

async function githubRequest<T>(endpoint: string, init: RequestInit = {}, options: { requireRepo?: boolean } = {}): Promise<T> {
  const env = getGithubEnv(options);
  const response = await fetch(`https://api.github.com${endpoint}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${env.token}`,
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...init.headers
    }
  });
  const rawBody = await response.text();
  const body = rawBody.length > 0 ? JSON.parse(rawBody) as unknown : {};

  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body
      ? String((body as { message: unknown }).message)
      : rawBody;

    throw new GithubApiError(message, response.status);
  }

  return body as T;
}

export async function getRepoInfo() {
  const env = getGithubEnv();
  const repoInfo = await githubRequest<GithubRepoResponse>(`/repos/${env.owner}/${env.repo}`);

  return {
    owner: env.owner,
    repo: env.repo,
    branch: env.branch,
    fullName: repoInfo.full_name,
    defaultBranch: repoInfo.default_branch,
    private: repoInfo.private,
    htmlUrl: repoInfo.html_url
  };
}

export async function createRepository(repoName: string, privateRepo = false) {
  const env = getGithubEnv({ requireRepo: false });
  const body = {
    name: repoName,
    private: privateRepo,
    auto_init: false
  };

  try {
    const repo = await githubRequest<GithubCreateRepoResponse>(
      `/orgs/${encodeURIComponent(env.owner)}/repos`,
      {
        method: "POST",
        body: JSON.stringify(body)
      },
      { requireRepo: false }
    );

    return {
      owner: env.owner,
      repo: repo.name,
      fullName: repo.full_name,
      private: repo.private,
      htmlUrl: repo.html_url,
      cloneUrl: repo.clone_url,
      sshUrl: repo.ssh_url,
      defaultBranch: repo.default_branch
    };
  } catch (error) {
    if (!(error instanceof GithubApiError) || (error.status !== 403 && error.status !== 404)) {
      throw error;
    }

    const repo = await githubRequest<GithubCreateRepoResponse>(
      "/user/repos",
      {
        method: "POST",
        body: JSON.stringify(body)
      },
      { requireRepo: false }
    );

    return {
      owner: env.owner,
      repo: repo.name,
      fullName: repo.full_name,
      private: repo.private,
      htmlUrl: repo.html_url,
      cloneUrl: repo.clone_url,
      sshUrl: repo.ssh_url,
      defaultBranch: repo.default_branch
    };
  }
}

function buildAuthenticatedRemote(remoteUrl: string, token: string) {
  const url = new URL(remoteUrl);

  if (url.protocol !== "https:" || url.hostname !== "github.com") {
    throw new Error("Only https://github.com remotes are supported for automated push.");
  }

  url.username = "x-access-token";
  url.password = token;

  return url.toString();
}

function runGit(args: string[], cwd: string) {
  const result = spawnSync("git", args, {
    cwd,
    encoding: "utf8",
    shell: false
  });

  if (result.status !== 0) {
    throw new Error(sanitizeSecrets(`git ${args.join(" ")} failed: ${result.stderr || result.stdout}`));
  }

  return result.stdout.trim();
}

export function pushRepository(remoteUrl: string, cwd = process.cwd()) {
  const env = getGithubEnv({ requireRepo: false });
  const authenticatedRemote = buildAuthenticatedRemote(remoteUrl, env.token);

  runGit(["branch", "-M", env.branch], cwd);
  runGit(["remote", "add", "origin", authenticatedRemote], cwd);
  runGit(["push", "-u", "origin", env.branch], cwd);

  return {
    branch: env.branch,
    remoteUrl
  };
}

export async function getFileContent(path: string) {
  const env = getGithubEnv();

  try {
    const file = await githubRequest<GithubContentResponse>(
      `/repos/${env.owner}/${env.repo}/contents/${encodePath(path)}?ref=${encodeURIComponent(env.branch)}`
    );

    if (file.encoding !== "base64") {
      throw new Error(`Unsupported GitHub file encoding for ${path}: ${file.encoding}`);
    }

    return {
      path: file.path,
      sha: file.sha,
      content: Buffer.from(file.content.replace(/\s/g, ""), "base64").toString("utf8")
    };
  } catch (error) {
    if (error instanceof GithubApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function createOrUpdateFile(path: string, content: string, message: string) {
  const env = getGithubEnv();
  const existingFile = await getFileContent(path);
  const body = {
    message,
    content: Buffer.from(content, "utf8").toString("base64"),
    branch: env.branch,
    sha: existingFile?.sha
  };

  return githubRequest<GithubFileUpdateResponse>(
    `/repos/${env.owner}/${env.repo}/contents/${encodePath(path)}`,
    {
      method: "PUT",
      body: JSON.stringify(body)
    }
  );
}

export function createCommitSummary(filesChanged: string[], taskId: string) {
  return [
    `AI agent: ${taskId}`,
    "",
    "Files changed:",
    ...filesChanged.map((file) => `- ${file}`),
    "",
    "Generated by local AI Developer Agent after allowedPaths, lint and build checks."
  ].join("\n");
}
