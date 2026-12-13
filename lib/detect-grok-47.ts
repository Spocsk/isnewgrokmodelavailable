export type StatusSource = "xai" | "docs";

export type GrokStatus = {
  available: boolean | null;
  checkedAt: string;
  source: StatusSource | null;
  modelId: string | null;
  error: string | null;
};

type ModelRecord = {
  id: string;
  aliases?: string[];
};

const XAI_MODELS_URL = "https://api.x.ai/v1/models";
const TIMEOUT_MS = 8000;

export const WATCHED_VERSION = "4.8";

export function isGrokModelId(id: string, version: string): boolean {
  const dotted = `grok-${version}`;
  const dashed = `grok-${version.replaceAll(".", "-")}`;
  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`^(?:${escape(dotted)}|${escape(dashed)})(?:[.-]|$)`, "i");
  return pattern.test(id);
}

function asModelRecord(value: unknown): ModelRecord | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  if (!("id" in value) || typeof value.id !== "string") {
    return null;
  }
  const aliases =
    "aliases" in value && Array.isArray(value.aliases)
      ? value.aliases.filter((alias): alias is string => typeof alias === "string")
      : undefined;
  return { id: value.id, aliases };
}

function modelsFromListPayload(payload: unknown): ModelRecord[] {
  if (typeof payload !== "object" || payload === null) {
    return [];
  }
  const lists: unknown[] = [];
  if ("data" in payload && Array.isArray(payload.data)) {
    lists.push(...payload.data);
  }
  if ("models" in payload && Array.isArray(payload.models)) {
    lists.push(...payload.models);
  }
  return lists
    .map(asModelRecord)
    .filter((model): model is ModelRecord => model !== null);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
): Promise<Response> {
  return fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

function status(partial: Omit<GrokStatus, "checkedAt">): GrokStatus {
  return {
    ...partial,
    checkedAt: new Date().toISOString(),
  };
}

function recordMatches(model: ModelRecord, version: string): boolean {
  if (isGrokModelId(model.id, version)) {
    return true;
  }
  return (model.aliases ?? []).some((alias) => isGrokModelId(alias, version));
}

async function detectFromXai(apiKey: string, version: string): Promise<GrokStatus> {
  const slug = `grok-${version}`;
  const headers = { Authorization: `Bearer ${apiKey}` };
  const byId = await fetchWithTimeout(`https://api.x.ai/v1/models/${slug}`, { headers });

  if (byId.ok) {
    const payload: unknown = await byId.json();
    const model = asModelRecord(payload);
    return status({
      available: true,
      source: "xai",
      modelId: model?.id ?? slug,
      error: null,
    });
  }

  if (byId.status === 404) {
    const listResponse = await fetchWithTimeout(XAI_MODELS_URL, { headers });
    if (!listResponse.ok) {
      throw new Error("xAI model list unreachable");
    }
    const payload: unknown = await listResponse.json();
    const hit = modelsFromListPayload(payload).find((model) => recordMatches(model, version));
    return status({
      available: Boolean(hit),
      source: "xai",
      modelId: hit?.id ?? null,
      error: null,
    });
  }

  if (byId.status === 401 || byId.status === 403) {
    console.error("xAI API key rejected; falling back to docs");
    return detectFromDocs(version);
  }

  throw new Error(`xAI catalogue: HTTP ${byId.status}`);
}

function urlIsModelPage(url: string, slug: string): boolean {
  try {
    const path = new URL(url).pathname.replace(/\/$/, "");
    return path.endsWith(`/models/${slug}`);
  } catch {
    return false;
  }
}

async function detectFromDocs(version: string): Promise<GrokStatus> {
  const slug = `grok-${version}`;
  const response = await fetchWithTimeout(`https://docs.x.ai/developers/models/${slug}`, {
    method: "GET",
    redirect: "follow",
    headers: { "User-Agent": "grok-status/1.0" },
  });

  if (response.status === 404) {
    return status({
      available: false,
      source: "docs",
      modelId: null,
      error: null,
    });
  }

  if (response.status === 200) {
    const landedOnModelPage = urlIsModelPage(response.url, slug);
    return status({
      available: landedOnModelPage,
      source: "docs",
      modelId: landedOnModelPage ? slug : null,
      error: null,
    });
  }

  throw new Error(`xAI docs: HTTP ${response.status}`);
}

export async function detectGrokVersion(version: string): Promise<GrokStatus> {
  const apiKey = process.env.XAI_API_KEY?.trim();

  try {
    if (apiKey) {
      return await detectFromXai(apiKey, version);
    }
    return await detectFromDocs(version);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Catalogue unreachable";
    return status({
      available: null,
      source: apiKey ? "xai" : "docs",
      modelId: null,
      error: message,
    });
  }
}

export function detectGrok47(): Promise<GrokStatus> {
  return detectGrokVersion("4.7");
}

export function detectGrok48(): Promise<GrokStatus> {
  return detectGrokVersion(WATCHED_VERSION);
}
