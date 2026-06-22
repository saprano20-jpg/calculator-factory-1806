import { getAgentEnvValue } from "./env-loader";

export type NetlifyDeployResult = {
  status: "success" | "skipped" | "failed";
  httpStatus?: number;
  reason?: string;
};

type NetlifySiteResponse = {
  id: string;
  name: string;
  url?: string;
  ssl_url?: string;
  admin_url?: string;
};

export class NetlifyApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown
  ) {
    super(message);
  }
}

function getNetlifyAuthToken() {
  return getAgentEnvValue("NETLIFY_AUTH_TOKEN");
}

export function validateNetlifyApiEnv() {
  const token = getNetlifyAuthToken();

  return {
    ok: token.length > 0,
    missing: token.length > 0 ? [] : ["NETLIFY_AUTH_TOKEN"]
  };
}

async function netlifyRequest<T>(endpoint: string, init: RequestInit = {}): Promise<T> {
  const token = getNetlifyAuthToken();

  if (token.length === 0) {
    throw new Error("Missing Netlify environment variables: NETLIFY_AUTH_TOKEN");
  }

  const response = await fetch(`https://api.netlify.com/api/v1${endpoint}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init.headers
    }
  });
  const rawBody = await response.text();
  const body = rawBody.length > 0 ? JSON.parse(rawBody) as unknown : {};

  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body
      ? String((body as { message: unknown }).message)
      : rawBody;

    throw new NetlifyApiError(`Netlify API returned HTTP ${response.status}: ${message}`, response.status, body);
  }

  return body as T;
}

export function validateBuildHookUrl(url = getAgentEnvValue("NETLIFY_BUILD_HOOK_URL")) {
  if (url.length === 0) {
    return {
      ok: false,
      reason: "NETLIFY_BUILD_HOOK_URL is not set."
    };
  }

  try {
    const parsedUrl = new URL(url);
    const isExpectedHost = parsedUrl.hostname === "api.netlify.com";
    const isExpectedPath = parsedUrl.pathname.startsWith("/build_hooks/");

    if (parsedUrl.protocol !== "https:" || !isExpectedHost || !isExpectedPath) {
      return {
        ok: false,
        reason: "NETLIFY_BUILD_HOOK_URL must be an https://api.netlify.com/build_hooks/... URL."
      };
    }

    return {
      ok: true
    };
  } catch {
    return {
      ok: false,
      reason: "NETLIFY_BUILD_HOOK_URL is not a valid URL."
    };
  }
}

export async function createSiteFromGitHub(repoName: string, siteName: string) {
  const githubOwner = getAgentEnvValue("GITHUB_OWNER");
  const branch = getAgentEnvValue("GITHUB_BRANCH") || "main";

  if (githubOwner.length === 0) {
    throw new Error("Missing GitHub environment variables for Netlify site creation: GITHUB_OWNER");
  }

  const site = await netlifyRequest<NetlifySiteResponse>("/sites", {
    method: "POST",
    body: JSON.stringify({
      name: siteName,
      repo: {
        provider: "github",
        repo: `${githubOwner}/${repoName}`,
        branch,
        cmd: "npm run build",
        dir: ""
      }
    })
  });

  return {
    id: site.id,
    name: site.name,
    url: site.ssl_url ?? site.url ?? "",
    adminUrl: site.admin_url ?? ""
  };
}

export async function triggerDeploy(siteId: string): Promise<NetlifyDeployResult> {
  try {
    const response = await netlifyRequest<{ id?: string }>(`/sites/${encodeURIComponent(siteId)}/builds`, {
      method: "POST",
      body: JSON.stringify({})
    });

    return {
      status: "success",
      reason: response.id ? `Build queued: ${response.id}` : "Build queued."
    };
  } catch (error) {
    return {
      status: "failed",
      reason: error instanceof Error ? error.message : String(error)
    };
  }
}

export async function triggerBuildHook(): Promise<NetlifyDeployResult> {
  const hookUrl = getAgentEnvValue("NETLIFY_BUILD_HOOK_URL");
  const validation = validateBuildHookUrl(hookUrl);

  if (!validation.ok) {
    return {
      status: hookUrl.length === 0 ? "skipped" : "failed",
      reason: validation.reason
    };
  }

  try {
    const response = await fetch(hookUrl, {
      method: "POST"
    });

    if (!response.ok) {
      return {
        status: "failed",
        httpStatus: response.status,
        reason: `Netlify build hook returned HTTP ${response.status}.`
      };
    }

    return {
      status: "success",
      httpStatus: response.status
    };
  } catch (error) {
    return {
      status: "failed",
      reason: error instanceof Error ? error.message : String(error)
    };
  }
}

export function createNetlifyDeploySummary(result: NetlifyDeployResult) {
  if (result.status === "success") {
    return `Deploy hook triggered successfully${result.httpStatus ? ` (HTTP ${result.httpStatus})` : ""}.`;
  }

  if (result.status === "skipped") {
    return `Deploy skipped: ${result.reason ?? "not configured"}`;
  }

  return `Deploy failed: ${result.reason ?? "unknown error"}`;
}
