// Core Poly Pizza API v1.1 client, validation, path safety, caching, and attribution helpers.
// Zero external dependencies so this module works identically inside OhMyGame's isolated entry worker
// and in standalone Node tests/scripts.

export const API_BASE = "https://api.poly.pizza/v1.1";
export const API_SETTINGS_URL = "https://poly.pizza/settings/api";
export const ALLOWED_AUTH_HOSTS = new Set(["api.poly.pizza", "static.poly.pizza"]);
export const SECRET_PLACEHOLDER = "{{secret:apiKey}}";
export const DEFAULT_DIRECTORY = "assets/models/polypizza";
export const CACHE_FILENAME = ".polypizza-cache.json";
export const MAX_LIMIT = 32;
export const MAX_BYTES = 100 * 1024 * 1024;

export const CATEGORIES = [
  { id: 0, slug: "food", label: "Food & Drink", aliases: ["food", "food-drink", "food & drink", "drink"] },
  { id: 1, slug: "clutter", label: "Clutter", aliases: ["clutter", "props", "misc-props"] },
  { id: 2, slug: "weapons", label: "Weapons", aliases: ["weapons", "weapon", "combat"] },
  { id: 3, slug: "transport", label: "Transport", aliases: ["transport", "vehicles", "vehicle", "cars"] },
  { id: 4, slug: "furniture", label: "Furniture & Decor", aliases: ["furniture", "furniture-decor", "furniture & decor", "decor"] },
  { id: 5, slug: "objects", label: "Objects", aliases: ["objects", "object", "items"] },
  { id: 6, slug: "nature", label: "Nature", aliases: ["nature", "plants", "trees", "environment"] },
  { id: 7, slug: "animals", label: "Animals", aliases: ["animals", "animal", "creatures", "pets"] },
  { id: 8, slug: "buildings", label: "Buildings", aliases: ["buildings", "building", "architecture", "structures"] },
  { id: 9, slug: "characters", label: "People & Characters", aliases: ["characters", "character", "people", "people & characters", "people-characters"] },
  { id: 10, slug: "scenes", label: "Scenes & Levels", aliases: ["scenes", "scene", "levels", "level", "scenes & levels", "scenes-levels"] },
  { id: 11, slug: "other", label: "Other", aliases: ["other", "misc"] },
];

const CATEGORY_LOOKUP = new Map();
for (const entry of CATEGORIES) {
  CATEGORY_LOOKUP.set(String(entry.id), entry.id);
  CATEGORY_LOOKUP.set(entry.slug, entry.id);
  CATEGORY_LOOKUP.set(entry.label.toLowerCase(), entry.id);
  for (const alias of entry.aliases) CATEGORY_LOOKUP.set(alias.toLowerCase(), entry.id);
}

const SAFE_ID_RE = /^[A-Za-z0-9_-]{2,64}$/;
const SAFE_USERNAME_RE = /^[A-Za-z0-9_.\-\s]{1,80}$/;

export function cleanText(value, max = 300) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

export function httpsUrl(value) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed.startsWith("https://") || trimmed.length > 2048) return undefined;
  return trimmed;
}

export function isAllowedAuthHost(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && ALLOWED_AUTH_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Scrub any accidental occurrence of a raw secret value from error text so the API key is never logged.
 */
export function redactSecret(message, secretValue) {
  let text = String(message ?? "");
  if (secretValue && secretValue !== SECRET_PLACEHOLDER && secretValue.length >= 4) {
    text = text.split(secretValue).join("[REDACTED]");
  }
  return text;
}

export function missingApiKeyError() {
  return new Error(
    `Poly Pizza API key is not configured. Get a free key at ${API_SETTINGS_URL}, then add it in OhMyGame under Settings -> Plugins -> Poly Pizza (Poly Pizza API Key), or run: omg plugin config polypizza apiKey <YOUR_KEY> (or set POLY_PIZZA_API_KEY in standalone scripts).`,
  );
}

export function rejectedApiKeyError(status) {
  return new Error(
    `Poly Pizza rejected the API key (HTTP ${status}). Verify or regenerate your key at ${API_SETTINGS_URL}, then update it in Settings -> Plugins -> Poly Pizza or via: omg plugin config polypizza apiKey <YOUR_KEY>.`,
  );
}

/**
 * Resolve auth token source:
 * - explicit `apiKey` option (for tests)
 * - `process.env.POLY_PIZZA_API_KEY` (when present in standalone/CLI/test environments)
 * - OhMyGame secret placeholder `{{secret:apiKey}}` when running with `host.fetch`
 */
export function resolveAuthToken({ apiKey, useHostSecret = true } = {}) {
  const direct = typeof apiKey === "string" ? apiKey.trim() : "";
  if (direct) return direct;
  const fromEnv = typeof process !== "undefined" && typeof process.env?.POLY_PIZZA_API_KEY === "string"
    ? process.env.POLY_PIZZA_API_KEY.trim()
    : "";
  if (fromEnv) return fromEnv;
  if (useHostSecret) return SECRET_PLACEHOLDER;
  return "";
}

/**
 * Maps user-friendly site values ("poly" | "pizza" | "psx") to the exact Poly Pizza API v1.1 query value ("pizza" | "psx").
 */
export function normalizeSite(site) {
  if (site === undefined || site === null || site === "") return "pizza";
  const normalized = String(site).trim().toLowerCase();
  if (normalized === "poly" || normalized === "pizza" || normalized === "poly.pizza") return "pizza";
  if (normalized === "psx" || normalized === "psx.poly.pizza") return "psx";
  throw new Error(`Invalid site "${site}". Use "poly" (default Poly Pizza) or "psx" (PSX Pizza).`);
}

export function publicSiteName(apiSite) {
  return apiSite === "psx" ? "psx" : "poly";
}

export function resolveCategoryId(category) {
  if (category === undefined || category === null || category === "" || String(category).toLowerCase() === "all") {
    return undefined;
  }
  if (typeof category === "number" && Number.isInteger(category) && category >= 0 && category <= 11) {
    return category;
  }
  const key = String(category).trim().toLowerCase();
  if (CATEGORY_LOOKUP.has(key)) return CATEGORY_LOOKUP.get(key);
  const valid = CATEGORIES.map((c) => `${c.slug} (${c.id})`).join(", ");
  throw new Error(`Unknown Poly Pizza category "${category}". Valid categories: ${valid}.`);
}

export function resolveLicenseCode(license) {
  if (license === undefined || license === null || license === "") return undefined;
  const key = String(license).trim().toLowerCase();
  if (key === "all" || key === "any") return undefined;
  if (key === "1" || key === "cc0" || key === "cc0 1.0" || key === "public-domain") return 1;
  if (key === "0" || key === "cc-by" || key === "cc by" || key === "cc-by 3.0" || key === "cc-by 4.0" || key === "by") return 0;
  throw new Error(`Unknown license filter "${license}". Use "all", "cc0", or "cc-by".`);
}

export function isCC0License(licence) {
  return /^cc0\b/i.test(String(licence ?? "").trim());
}

export function assertModelId(id, label = "model ID") {
  const value = String(id ?? "").trim();
  if (!SAFE_ID_RE.test(value)) {
    throw new Error(`Invalid ${label} "${id}". Expected an alphanumeric Poly Pizza ID (2-64 characters).`);
  }
  return value;
}

export function assertUsername(username) {
  const value = String(username ?? "").trim();
  if (!SAFE_USERNAME_RE.test(value) || value.includes("/") || value.includes("\\") || value.includes("..")) {
    throw new Error(`Invalid Poly Pizza username "${username}".`);
  }
  return value;
}

/**
 * Parse Draft.js JSON string descriptions (returned by Poly Pizza lists) into clean plain text.
 */
export function parseDescription(raw) {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("{") && trimmed.includes('"blocks"')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed?.blocks)) {
        const joined = parsed.blocks
          .map((block) => (typeof block?.text === "string" ? block.text.trim() : ""))
          .filter(Boolean)
          .join("\n");
        if (joined) return joined.slice(0, 1500);
      }
    } catch {
      // Fall through to raw string.
    }
  }
  return trimmed.slice(0, 1500);
}

export function modelPageUrl(id, site = "poly") {
  const host = site === "psx" ? "https://psx.poly.pizza" : "https://poly.pizza";
  return `${host}/m/${encodeURIComponent(id)}`;
}

/**
 * Normalize a raw Poly Pizza v1.1 Model JSON object into a compact, consistent structure.
 */
export function normalizeModel(raw, fallbackApiSite = "pizza") {
  if (!raw || typeof raw !== "object") return null;
  const id = cleanText(String(raw.ID ?? raw.id ?? ""), 64);
  if (!id) return null;

  const rawSite = cleanText(String(raw.Site ?? raw.site ?? ""), 16)?.toLowerCase();
  const site = rawSite === "psx" || (!rawSite && fallbackApiSite === "psx") ? "psx" : "poly";
  const title = cleanText(raw.Title ?? raw.title, 200) ?? "Untitled Model";
  const triRaw = raw["Tri Count"] ?? raw.triCount ?? raw.TriCount;
  const triCount = Number.isFinite(Number(triRaw)) ? Math.max(0, Math.round(Number(triRaw))) : null;
  const category = cleanText(raw.Category ?? raw.category, 80) ?? "Other";
  const tags = Array.isArray(raw.Tags ?? raw.tags)
    ? (raw.Tags ?? raw.tags).map((t) => cleanText(String(t), 60)).filter(Boolean).slice(0, 24)
    : [];
  const licence = cleanText(raw.Licence ?? raw.License ?? raw.licence ?? raw.license, 80) ?? "Unknown";
  const animated = Boolean(raw.Animated ?? raw.animated ?? false);
  const thumbnailUrl = httpsUrl(raw.Thumbnail ?? raw.thumbnailUrl ?? raw.thumbnail) ?? null;
  const downloadUrl = httpsUrl(raw.Download ?? raw.downloadUrl ?? raw.download) ?? null;
  const fbxUrl = httpsUrl(raw.DownloadFBX ?? raw.FBX ?? raw.fbxUrl) ?? null;
  const creator = cleanText(raw.Creator?.Username ?? raw.Creator?.username ?? raw.creator, 120) ?? null;
  const creatorAvatarUrl = httpsUrl(raw.Creator?.DPURL ?? raw.Creator?.dpurl) ?? null;
  const url = modelPageUrl(id, site);
  const attribution =
    cleanText(raw.Attribution ?? raw.attribution, 500) ??
    `"${title}"${creator ? ` by ${creator}` : ""}, ${url}. Licence: ${licence}`;
  const description = parseDescription(raw.Description ?? raw.description);
  const uploaded = cleanText(raw.Uploaded ?? raw.uploaded, 64);
  const orbit = raw.Orbit && typeof raw.Orbit === "object"
    ? {
        phi: raw.Orbit.phi !== undefined ? String(raw.Orbit.phi) : undefined,
        theta: raw.Orbit.theta !== undefined ? String(raw.Orbit.theta) : undefined,
        radius: raw.Orbit.radius !== undefined ? String(raw.Orbit.radius) : undefined,
      }
    : undefined;

  return {
    id,
    title,
    triCount,
    category,
    tags,
    licence,
    animated,
    thumbnailUrl,
    downloadUrl,
    ...(fbxUrl ? { fbxUrl } : {}),
    attribution,
    creator,
    ...(creatorAvatarUrl ? { creatorAvatarUrl } : {}),
    site,
    url,
    ...(description ? { description } : {}),
    ...(uploaded ? { uploaded } : {}),
    ...(orbit ? { orbit } : {}),
  };
}

export function slugify(title, fallback = "model") {
  const slug = String(title ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return slug || fallback;
}

/**
 * Validates and normalizes a project-relative path so downloads can NEVER escape the project directory.
 */
export function sanitizeRelativePath(inputPath, { allowEmpty = false } = {}) {
  if (typeof inputPath !== "string") {
    if (allowEmpty) return "";
    throw new Error("Target path must be a non-empty project-relative string.");
  }
  if (inputPath.includes("\0")) {
    throw new Error("Target path contains an invalid null byte.");
  }
  const normalized = inputPath.replace(/\\/g, "/").trim();
  if (!normalized) {
    if (allowEmpty) return "";
    throw new Error("Target path must not be empty.");
  }
  if (/^[a-zA-Z]:/.test(normalized) || normalized.startsWith("/") || normalized.startsWith("//")) {
    throw new Error(`Destination path "${inputPath}" must be project-relative (absolute paths are not allowed).`);
  }
  const parts = normalized.split("/").filter((part) => part !== "" && part !== ".");
  for (const part of parts) {
    if (part === "..") {
      throw new Error(`Destination path "${inputPath}" escapes the project directory (".." is not allowed).`);
    }
    if (/[<>:"|?*]/.test(part)) {
      throw new Error(`Destination path "${inputPath}" contains unsupported filename characters.`);
    }
  }
  if (parts.length === 0) {
    if (allowEmpty) return "";
    throw new Error(`Destination path "${inputPath}" is invalid.`);
  }
  return parts.join("/");
}

export function buildModelPath({ directory, filename, title, id, ext }) {
  const safeExt = ext === "fbx" ? "fbx" : "glb";
  const defaultFile = `${slugify(title)}-${id}.${safeExt}`;
  const cleanDir = sanitizeRelativePath(directory || DEFAULT_DIRECTORY);
  if (!filename) {
    return `${cleanDir}/${defaultFile}`;
  }
  const cleanFile = sanitizeRelativePath(filename);
  const withExt = /\.(glb|fbx)$/i.test(cleanFile) ? cleanFile : `${cleanFile}.${safeExt}`;
  if (withExt.includes("/")) {
    return withExt;
  }
  return `${cleanDir}/${withExt}`;
}

export function siblingPath(modelRelPath, newExt) {
  return modelRelPath.replace(/\.(glb|fbx)$/i, "") + newExt;
}

/**
 * Validate binary GLB file header (magic "glTF", version 2, sane declared byte length, not HTML/XML/empty).
 */
export function validateGlbBytes(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 12) {
    return { ok: false, reason: "Downloaded file is empty or shorter than a 12-byte GLB header." };
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== "glTF") {
    const snippet = new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(0, 120)).trim();
    const looksText = /^<(?:!doctype|html|\?xml)|^\{/i.test(snippet);
    return {
      ok: false,
      reason: looksText
        ? "Server returned an HTML/XML/JSON error response instead of a binary GLB model."
        : `Invalid GLB magic header "${magic.replace(/[^\x20-\x7e]/g, "?")}"; expected "glTF".`,
    };
  }
  const version = view.getUint32(4, true);
  const declaredLength = view.getUint32(8, true);
  if (version !== 2) {
    return { ok: false, reason: `Unsupported GLB version ${version}; expected glTF 2.0.` };
  }
  if (declaredLength < 12 || declaredLength > bytes.byteLength + 16) {
    return { ok: false, reason: `Corrupt GLB header length (${declaredLength} vs ${bytes.byteLength} bytes received).` };
  }
  return { ok: true, format: "glb", bytes: bytes.byteLength };
}

/**
 * Validate binary or ASCII FBX payload (rejecting HTML/XML error pages or empty bodies).
 */
export function validateFbxBytes(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 24) {
    return { ok: false, reason: "Downloaded file is empty or too short to be an FBX model." };
  }
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 64));
  if (head.startsWith("Kaydara FBX Binary")) {
    return { ok: true, format: "fbx", variant: "binary", bytes: bytes.byteLength };
  }
  if (/^\s*;\s*FBX\b/i.test(head) || /FBXHeaderExtension/i.test(head)) {
    return { ok: true, format: "fbx", variant: "ascii", bytes: bytes.byteLength };
  }
  return { ok: false, reason: "Response is not a valid binary or ASCII FBX file (likely an error page)." };
}

/**
 * Validate thumbnail bytes (JPEG, WebP, or PNG) and return canonical extension.
 */
export function validateImageBytes(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 12) {
    return { ok: false, reason: "Thumbnail response is empty or truncated." };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ok: true, ext: ".jpg", mime: "image/jpeg" };
  }
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return { ok: true, ext: ".webp", mime: "image/webp" };
  }
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { ok: true, ext: ".png", mime: "image/png" };
  }
  return { ok: false, reason: "Thumbnail response is not a valid JPEG, WebP, or PNG image." };
}

function parseRetryAfterMs(headerValue) {
  if (!headerValue) return null;
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(10_000, Math.round(seconds * 1000));
  }
  const dateMs = Date.parse(headerValue);
  if (Number.isFinite(dateMs)) {
    return Math.min(10_000, Math.max(0, dateMs - Date.now()));
  }
  return null;
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new Error("Aborted"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(signal.reason ?? new Error("Aborted"));
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function formatZodIssues(body) {
  const issues = body?.error?.issues;
  if (!Array.isArray(issues) || !issues.length) return undefined;
  return issues
    .slice(0, 4)
    .map((issue) => {
      const path = Array.isArray(issue.path) && issue.path.length ? `${issue.path.join(".")}: ` : "";
      return `${path}${issue.message ?? issue.code ?? "invalid"}`;
    })
    .join("; ");
}

function isMissingSecretMessage(message) {
  return /secret|apiKey|not set|missing key|unconfigured|plugin config/i.test(String(message ?? ""));
}

/**
 * Execute an authenticated Poly Pizza HTTP request with automatic retry/backoff on 429 and transient 5xx.
 */
export async function polyFetch(url, {
  fetchImpl,
  apiKey,
  useHostSecret = true,
  signal,
  maxRetries = 3,
  baseDelayMs = 450,
  accept,
} = {}) {
  if (!httpsUrl(url)) {
    throw new Error(`Refusing non-HTTPS URL: ${url}`);
  }
  const token = resolveAuthToken({ apiKey, useHostSecret });
  if (!token) {
    throw missingApiKeyError();
  }
  const doFetch = fetchImpl ?? globalThis.fetch;
  if (typeof doFetch !== "function") {
    throw new Error("No fetch implementation available.");
  }

  const headers = {};
  if (isAllowedAuthHost(url)) {
    headers["x-auth-token"] = token;
  }
  if (accept) {
    headers["Accept"] = accept;
  }

  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    let response;
    try {
      response = await doFetch(url, { method: "GET", headers, signal });
    } catch (err) {
      if (signal?.aborted) throw err;
      const msg = redactSecret(err instanceof Error ? err.message : String(err), token);
      if (token === SECRET_PLACEHOLDER && isMissingSecretMessage(msg)) {
        throw missingApiKeyError();
      }
      lastError = new Error(`Could not reach Poly Pizza (${msg})`);
      if (attempt < maxRetries) {
        const delay = Math.min(8000, baseDelayMs * 2 ** attempt);
        await sleep(delay, signal);
        continue;
      }
      throw lastError;
    }

    if (response.status === 401 || response.status === 403) {
      // On static.poly.pizza (e.g. probing an optional .fbx), let the caller inspect 403 if desired via allow403?
      // API host 401/403 is always an auth error; static host 401 is auth, 403 may be missing S3 object (handled separately).
      const host = new URL(url).hostname.toLowerCase();
      if (host === "api.poly.pizza" || response.status === 401) {
        throw rejectedApiKeyError(response.status);
      }
      return response;
    }

    if (response.status === 429 || (response.status >= 500 && response.status <= 599)) {
      if (attempt < maxRetries) {
        const retryAfter = parseRetryAfterMs(response.headers?.get?.("retry-after"));
        const jitter = Math.floor(Math.random() * 120);
        const delay = retryAfter !== null ? retryAfter : Math.min(8000, baseDelayMs * 2 ** attempt + jitter);
        await sleep(delay, signal);
        continue;
      }
      if (response.status === 429) {
        throw new Error("Poly Pizza rate limit reached (HTTP 429) after retries. Wait a moment and try again.");
      }
      throw new Error(`Poly Pizza server error (HTTP ${response.status}) persisted after retries. Try again shortly.`);
    }

    return response;
  }

  throw lastError ?? new Error("Poly Pizza request failed.");
}

export async function polyJson(url, options = {}) {
  const response = await polyFetch(url, { ...options, accept: "application/json" });
  if (response.status === 404) {
    throw new Error("Poly Pizza resource not found (HTTP 404). Check that the model ID, list ID, or username is correct.");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => undefined);
    const detail = formatZodIssues(body) ?? cleanText(body?.message ?? body?.error ?? body?.detail, 300);
    throw new Error(`Poly Pizza API returned HTTP ${response.status}${detail ? `: ${detail}` : ""}`);
  }
  try {
    return await response.json();
  } catch {
    throw new Error("Poly Pizza returned an invalid JSON payload.");
  }
}

export function buildSearchUrl({ query, category, license, animated, site, limit = 24, page = 0 } = {}) {
  const apiSite = normalizeSite(site);
  const cleanQuery = cleanText(query, 200);
  const categoryId = resolveCategoryId(category);
  const licenseCode = resolveLicenseCode(license);
  const safeLimit = Math.min(MAX_LIMIT, Math.max(1, Number.isFinite(Number(limit)) ? Math.floor(Number(limit)) : 24));
  const safePage = Math.max(0, Number.isFinite(Number(page)) ? Math.floor(Number(page)) : 0);

  const params = new URLSearchParams();
  params.set("Limit", String(safeLimit));
  params.set("Page", String(safePage));
  params.set("site", apiSite);
  if (categoryId !== undefined) params.set("Category", String(categoryId));
  if (licenseCode !== undefined) params.set("License", String(licenseCode));
  if (animated === true) params.set("Animated", "1");

  const path = cleanQuery ? `/search/${encodeURIComponent(cleanQuery)}` : "/search";
  return { url: `${API_BASE}${path}?${params.toString()}`, apiSite, hasServerFilter: Boolean(cleanQuery || categoryId !== undefined || licenseCode !== undefined || animated === true) };
}

/**
 * Search Poly Pizza (or PSX Pizza via site="psx") with optional keyword, category, license, animated,
 * and client-side triangle count range filtering.
 */
export async function searchModels(params = {}, fetchOptions = {}) {
  const {
    query = "",
    category,
    license,
    animated,
    minTris,
    maxTris,
    site = "poly",
    limit = 24,
    page = 0,
  } = params;

  const safeLimit = Math.min(MAX_LIMIT, Math.max(1, Number.isFinite(Number(limit)) ? Math.floor(Number(limit)) : 24));
  const safePage = Math.max(0, Number.isFinite(Number(page)) ? Math.floor(Number(page)) : 0);
  const minT = minTris !== undefined && minTris !== null && minTris !== "" ? Math.max(0, Math.floor(Number(minTris))) : undefined;
  const maxT = maxTris !== undefined && maxTris !== null && maxTris !== "" ? Math.max(0, Math.floor(Number(maxTris))) : undefined;
  if (minT !== undefined && maxT !== undefined && minT > maxT) {
    throw new Error(`Invalid triangle range: minTris (${minT}) cannot exceed maxTris (${maxT}).`);
  }

  const built = buildSearchUrl({ query, category, license, animated, site, limit: safeLimit, page: safePage });

  let rawResults = [];
  let total = 0;

  if (built.hasServerFilter) {
    const payload = await polyJson(built.url, fetchOptions);
    rawResults = Array.isArray(payload?.results) ? payload.results : [];
    total = Number.isFinite(Number(payload?.total)) ? Number(payload.total) : rawResults.length;
  } else {
    // Poly Pizza /v1.1/search requires at least one filter when no keyword is provided.
    // Query CC0 (1) and CC-BY (0) in parallel and interleave so browsing "all" works seamlessly.
    const half = Math.max(1, Math.ceil(safeLimit / 2));
    const cc0Url = buildSearchUrl({ license: "cc0", site, limit: half, page: safePage }).url;
    const ccByUrl = buildSearchUrl({ license: "cc-by", site, limit: half, page: safePage }).url;
    const [cc0Payload, ccByPayload] = await Promise.all([
      polyJson(cc0Url, fetchOptions),
      polyJson(ccByUrl, fetchOptions),
    ]);
    const listA = Array.isArray(cc0Payload?.results) ? cc0Payload.results : [];
    const listB = Array.isArray(ccByPayload?.results) ? ccByPayload.results : [];
    total = (Number(cc0Payload?.total) || listA.length) + (Number(ccByPayload?.total) || listB.length);
    const seen = new Set();
    const maxLen = Math.max(listA.length, listB.length);
    for (let i = 0; i < maxLen && rawResults.length < safeLimit; i++) {
      for (const item of [listA[i], listB[i]]) {
        if (!item) continue;
        const id = item.ID ?? item.id;
        if (id && !seen.has(id)) {
          seen.add(id);
          rawResults.push(item);
          if (rawResults.length >= safeLimit) break;
        }
      }
    }
  }

  let models = rawResults.map((item) => normalizeModel(item, built.apiSite)).filter(Boolean);

  if (animated === false) {
    models = models.filter((m) => !m.animated);
  }
  if (minT !== undefined) {
    models = models.filter((m) => m.triCount !== null && m.triCount >= minT);
  }
  if (maxT !== undefined) {
    models = models.filter((m) => m.triCount !== null && m.triCount <= maxT);
  }

  const hasMore = (safePage + 1) * safeLimit < total;

  return {
    site: publicSiteName(built.apiSite),
    page: safePage,
    limit: safeLimit,
    total,
    count: models.length,
    hasMore,
    models,
  };
}

export async function getModel(id, fetchOptions = {}) {
  const safeId = assertModelId(id, "model ID");
  const payload = await polyJson(`${API_BASE}/model/${encodeURIComponent(safeId)}`, fetchOptions);
  const model = normalizeModel(payload);
  if (!model) {
    throw new Error(`Poly Pizza returned an unexpected payload for model "${safeId}".`);
  }
  return model;
}

export async function getList(id, { limit, page = 0 } = {}, fetchOptions = {}) {
  const safeId = assertModelId(id, "list ID");
  const payload = await polyJson(`${API_BASE}/list/${encodeURIComponent(safeId)}`, fetchOptions);
  const allModels = (Array.isArray(payload?.Models) ? payload.Models : [])
    .map((m) => normalizeModel(m))
    .filter(Boolean);

  let models = allModels;
  const safePage = Math.max(0, Number.isFinite(Number(page)) ? Math.floor(Number(page)) : 0);
  const safeLimit = limit !== undefined && limit !== null ? Math.max(1, Math.min(200, Math.floor(Number(limit)))) : undefined;
  if (safeLimit !== undefined) {
    const start = safePage * safeLimit;
    models = allModels.slice(start, start + safeLimit);
  }

  return {
    id: safeId,
    name: cleanText(payload?.Name, 200) ?? `List ${safeId}`,
    description: parseDescription(payload?.Description) ?? null,
    owner: cleanText(payload?.Owner?.username ?? payload?.Owner?.Username, 120) ?? null,
    visibility: cleanText(payload?.Visibility, 40) ?? null,
    tags: Array.isArray(payload?.Tags) ? payload.Tags.map((t) => cleanText(String(t), 60)).filter(Boolean) : [],
    views: Number.isFinite(Number(payload?.Views)) ? Number(payload.Views) : null,
    downloads: Number.isFinite(Number(payload?.Downloads)) ? Number(payload.Downloads) : null,
    total: allModels.length,
    count: models.length,
    page: safePage,
    models,
  };
}

export async function getUserModels(username, { site = "poly", limit = 32, page = 0 } = {}, fetchOptions = {}) {
  const safeUser = assertUsername(username);
  const apiSite = normalizeSite(site);
  const safeLimit = Math.min(MAX_LIMIT, Math.max(1, Number.isFinite(Number(limit)) ? Math.floor(Number(limit)) : 32));
  const safePage = Math.max(0, Number.isFinite(Number(page)) ? Math.floor(Number(page)) : 0);

  const params = new URLSearchParams({
    Limit: String(safeLimit),
    Page: String(safePage),
    site: apiSite,
  });

  const payload = await polyJson(`${API_BASE}/user/${encodeURIComponent(safeUser)}?${params.toString()}`, fetchOptions);
  const models = (Array.isArray(payload?.models) ? payload.models : [])
    .map((m) => normalizeModel(m, apiSite))
    .filter(Boolean);

  return {
    username: cleanText(payload?.username, 120) ?? safeUser,
    site: publicSiteName(apiSite),
    avatarUrl: httpsUrl(payload?.DPURL) ?? null,
    about: parseDescription(payload?.About) ?? null,
    socials: payload?.Socials && typeof payload.Socials === "object"
      ? {
          twitter: cleanText(payload.Socials.Twitter, 120) ?? null,
          youtube: cleanText(payload.Socials.Youtube, 120) ?? null,
          website: cleanText(payload.Socials.Website, 300) ?? null,
        }
      : null,
    lists: Array.isArray(payload?.lists) ? payload.lists.map((l) => cleanText(String(l), 64)).filter(Boolean) : [],
    page: safePage,
    limit: safeLimit,
    count: models.length,
    models,
  };
}

/**
 * Derive candidate FBX URL from a model (explicit fbxUrl if present, else static.poly.pizza .glb -> .fbx).
 */
export function deriveFbxUrl(model) {
  if (model?.fbxUrl) return model.fbxUrl;
  if (model?.downloadUrl && /\.glb(\?.*)?$/i.test(model.downloadUrl)) {
    return model.downloadUrl.replace(/\.glb(\?.*)?$/i, ".fbx$1");
  }
  return null;
}

/**
 * Derive candidate JPEG thumbnail URL (Poly Pizza hosts both .webp and .jpg on static.poly.pizza).
 */
export function deriveThumbnailUrls(model) {
  const urls = [];
  const raw = model?.thumbnailUrl;
  if (!raw) return urls;
  if (/\.webp(\?.*)?$/i.test(raw)) {
    urls.push(raw.replace(/\.webp(\?.*)?$/i, ".jpg$1"));
    urls.push(raw);
  } else {
    urls.push(raw);
  }
  return urls;
}

/**
 * Build or update CREDITS.md content idempotently for a downloaded Poly Pizza model.
 * - Mandatory entry for CC-BY (or any non-CC0 license) using API attribution text and links.
 * - Skips mandatory entry for CC0 1.0 unless `includeOptionalCredits` is true (marked clearly as optional).
 */
export function mergeCreditsMarkdown(existingContent, model, savedPath, { includeOptionalCredits = false } = {}) {
  const cc0 = isCC0License(model.licence);
  if (cc0 && !includeOptionalCredits) {
    return { updated: false, skippedCC0: true, content: existingContent ?? "" };
  }

  const marker = `<!-- polypizza:${model.id} -->`;
  const heading = cc0 ? "## Poly Pizza (Optional CC0 Credits)" : "## Poly Pizza (CC-BY Attribution)";
  const entryLine = `- ${model.attribution} — \`${savedPath}\` ${marker}`;

  const current = typeof existingContent === "string" ? existingContent : "";
  const lines = current ? current.replace(/\r\n/g, "\n").split("\n") : [];

  // Replace existing line if this model ID was already recorded (idempotent update).
  const existingIdx = lines.findIndex((line) => line.includes(marker));
  if (existingIdx !== -1) {
    if (lines[existingIdx] === entryLine) {
      return { updated: false, skippedCC0: false, content: current };
    }
    lines[existingIdx] = entryLine;
    return { updated: true, skippedCC0: false, content: lines.join("\n").replace(/\n*$/, "\n") };
  }

  // Also avoid duplicating if host.write already inserted an identical URL line; still ensure full API attribution is kept cleanly.
  if (!current.trim()) {
    const fresh = `# Credits\n\n${heading}\n\n${entryLine}\n`;
    return { updated: true, skippedCC0: false, content: fresh };
  }

  const sectionIdx = lines.findIndex((line) => line.trim() === heading);
  if (sectionIdx !== -1) {
    // Insert right after the last bullet under this heading.
    let insertAt = sectionIdx + 1;
    while (insertAt < lines.length && lines[insertAt].trim() === "") insertAt++;
    while (insertAt < lines.length && lines[insertAt].startsWith("- ")) insertAt++;
    lines.splice(insertAt, 0, entryLine);
    return { updated: true, skippedCC0: false, content: lines.join("\n").replace(/\n*$/, "\n") };
  }

  const base = current.replace(/\n*$/, "");
  return { updated: true, skippedCC0: false, content: `${base}\n\n${heading}\n\n${entryLine}\n` };
}

/**
 * Download a Poly Pizza model (with format selection, binary validation, model-ID cache, optional thumbnail/metadata,
 * and automatic CREDITS.md management). Works with OhMyGame's `host` or any compatible IO adapter.
 */
export async function downloadModel(input, io, fetchOptions = {}) {
  const id = assertModelId(input?.id, "model ID");
  const requestedFormat = String(input?.format ?? "glb").trim().toLowerCase();
  if (requestedFormat !== "glb" && requestedFormat !== "fbx") {
    throw new Error(`Unsupported format "${input?.format}". Use "glb" (default) or "fbx".`);
  }
  const strictFormat = Boolean(input?.strictFormat);
  const force = Boolean(input?.force);
  const downloadThumbnail = Boolean(input?.downloadThumbnail);
  const saveMetadata = Boolean(input?.saveMetadata);
  const updateCredits = input?.updateCredits !== false;
  const includeOptionalCredits = Boolean(input?.includeOptionalCredits);
  const directory = sanitizeRelativePath(input?.directory || DEFAULT_DIRECTORY);
  const cachePath = `${directory}/${CACHE_FILENAME}`;

  // Load cache index if present.
  let cache = {};
  try {
    const rawCache = await io.read(cachePath);
    const parsed = JSON.parse(new TextDecoder("utf-8").decode(rawCache));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      cache = parsed;
    }
  } catch {
    cache = {};
  }

  const cacheKey = `${id}:${requestedFormat}`;
  if (!force && cache[cacheKey] && !input?.filename) {
    const entry = cache[cacheKey];
    try {
      const existingBytes = await io.read(entry.path);
      if (existingBytes && existingBytes.byteLength > 12) {
        const thumbPath = entry.thumbnailPath ?? null;
        const metaPath = entry.metadataPath ?? null;
        const missingExtras = (downloadThumbnail && !thumbPath) || (saveMetadata && !metaPath);
        if (!missingExtras) {
          return {
            cached: true,
            id,
            title: entry.title,
            site: entry.site ?? "poly",
            format: entry.format,
            requestedFormat,
            fallbackUsed: Boolean(entry.fallbackUsed),
            path: entry.path,
            bytes: existingBytes.byteLength,
            thumbnailPath: thumbPath,
            metadataPath: metaPath,
            licence: entry.licence,
            attribution: entry.attribution,
            creditsUpdated: false,
            creditsSkippedCC0: isCC0License(entry.licence),
            url: entry.url ?? modelPageUrl(id, entry.site ?? "poly"),
          };
        }
      }
    } catch {
      // Cached file was moved/deleted — re-download cleanly.
    }
  }

  io.progress?.(`Fetching Poly Pizza metadata for ${id}`, 0.15);
  const model = await getModel(id, fetchOptions);
  if (!model.downloadUrl) {
    throw new Error(`Poly Pizza model "${model.title}" (${id}) has no download URL available.`);
  }

  let actualFormat = requestedFormat;
  let fallbackUsed = false;
  let bytes = null;

  if (requestedFormat === "fbx") {
    const fbxUrl = deriveFbxUrl(model);
    let fbxOk = false;
    if (fbxUrl) {
      io.progress?.(`Checking FBX availability for ${model.title}`, 0.35);
      const res = await polyFetch(fbxUrl, fetchOptions);
      if (res.ok) {
        const buf = new Uint8Array(await res.arrayBuffer());
        if (buf.byteLength <= MAX_BYTES) {
          const check = validateFbxBytes(buf);
          if (check.ok) {
            bytes = buf;
            fbxOk = true;
          }
        }
      }
    }
    if (!fbxOk) {
      if (strictFormat) {
        throw new Error(
          `Poly Pizza does not host an .fbx download for "${model.title}" (${id}). Re-run with format="glb" (standard for Three.js, WebGPU, and Blender).`,
        );
      }
      actualFormat = "glb";
      fallbackUsed = true;
    }
  }

  if (!bytes) {
    io.progress?.(`Downloading ${model.title} (.glb)`, 0.5);
    const res = await polyFetch(model.downloadUrl, fetchOptions);
    if (!res.ok) {
      throw new Error(`Failed to download "${model.title}" from Poly Pizza (HTTP ${res.status}).`);
    }
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength > MAX_BYTES) {
      throw new Error(`Model "${model.title}" exceeds the 100 MB download limit (${buf.byteLength} bytes).`);
    }
    const check = validateGlbBytes(buf);
    if (!check.ok) {
      throw new Error(`Downloaded "${model.title}" failed binary GLB verification: ${check.reason}`);
    }
    bytes = buf;
  }

  const targetPath = buildModelPath({
    directory,
    filename: input?.filename,
    title: model.title,
    id: model.id,
    ext: actualFormat,
  });

  io.progress?.(`Saving ${targetPath}`, 0.75);
  const writtenPath = await io.write(targetPath, bytes);

  let thumbnailPath = null;
  if (downloadThumbnail) {
    const thumbCandidates = deriveThumbnailUrls(model);
    for (const thumbUrl of thumbCandidates) {
      try {
        const res = await polyFetch(thumbUrl, { ...fetchOptions, maxRetries: 1 });
        if (!res.ok) continue;
        const imgBytes = new Uint8Array(await res.arrayBuffer());
        const check = validateImageBytes(imgBytes);
        if (!check.ok) continue;
        const relThumb = siblingPath(targetPath, check.ext);
        await io.write(relThumb, imgBytes);
        thumbnailPath = relThumb;
        break;
      } catch {
        // Try next candidate (e.g. .webp fallback).
      }
    }
  }

  let metadataPath = null;
  if (saveMetadata) {
    const relMeta = siblingPath(targetPath, ".meta.json");
    const metaDoc = {
      ...model,
      downloadedAt: new Date().toISOString(),
      format: actualFormat,
      file: targetPath,
      ...(thumbnailPath ? { thumbnailFile: thumbnailPath } : {}),
    };
    await io.write(relMeta, new TextEncoder().encode(JSON.stringify(metaDoc, null, 2) + "\n"));
    metadataPath = relMeta;
  }

  let creditsUpdated = false;
  let creditsSkippedCC0 = isCC0License(model.licence);
  if (updateCredits) {
    let existingCredits = "";
    try {
      const rawCredits = await io.read("CREDITS.md");
      existingCredits = new TextDecoder("utf-8").decode(rawCredits);
    } catch {
      existingCredits = "";
    }
    const merged = mergeCreditsMarkdown(existingCredits, model, targetPath, { includeOptionalCredits });
    creditsUpdated = merged.updated;
    creditsSkippedCC0 = merged.skippedCC0;
    if (merged.updated) {
      await io.write("CREDITS.md", new TextEncoder().encode(merged.content));
    }
  }

  // Update model-ID cache index inside target directory.
  cache[cacheKey] = {
    id: model.id,
    title: model.title,
    site: model.site,
    format: actualFormat,
    fallbackUsed,
    path: targetPath,
    thumbnailPath,
    metadataPath,
    licence: model.licence,
    attribution: model.attribution,
    url: model.url,
    downloadedAt: new Date().toISOString(),
  };
  // Also record under actualFormat key if fallback occurred so subsequent .glb requests hit cache too.
  cache[`${model.id}:${actualFormat}`] = cache[cacheKey];
  try {
    await io.write(cachePath, new TextEncoder().encode(JSON.stringify(cache, null, 2) + "\n"));
  } catch {
    // Non-fatal if cache write fails.
  }

  io.progress?.(`Downloaded ${model.title}`, 1);

  return {
    cached: false,
    id: model.id,
    title: model.title,
    site: model.site,
    creator: model.creator,
    triCount: model.triCount,
    category: model.category,
    tags: model.tags,
    animated: model.animated,
    format: actualFormat,
    requestedFormat,
    fallbackUsed,
    path: targetPath,
    writtenPath,
    bytes: bytes.byteLength,
    thumbnailPath,
    metadataPath,
    licence: model.licence,
    attribution: model.attribution,
    creditsUpdated,
    creditsSkippedCC0,
    url: model.url,
  };
}
