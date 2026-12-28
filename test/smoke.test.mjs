// Smoke test suite for the Poly Pizza OhMyGame plugin.
// Runs mocked end-to-end checks by default (zero network required).
// When POLY_PIZZA_API_KEY is present in the environment, also runs a read-only live API v1.1 check.

import assert from "node:assert/strict";
import {
  API_BASE,
  API_SETTINGS_URL,
  downloadModel,
  getList,
  getModel,
  getUserModels,
  mergeCreditsMarkdown,
  normalizeSite,
  sanitizeRelativePath,
  searchModels,
  validateFbxBytes,
  validateGlbBytes,
} from "../lib/polypizza.mjs";

function makeValidGlb(payloadSize = 32) {
  const total = 12 + payloadSize;
  const buf = new Uint8Array(total);
  const view = new DataView(buf.buffer);
  buf[0] = 0x67; // g
  buf[1] = 0x6c; // l
  buf[2] = 0x54; // T
  buf[3] = 0x46; // F
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  return buf;
}

function makeValidFbx() {
  const head = "Kaydara FBX Binary  \0\x1a\x00\x00\x00\x00\x00\x00\x00\x00";
  return new TextEncoder().encode(head);
}

function makeValidJpeg() {
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00]);
}

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

function makeMemoryIo() {
  const files = new Map();
  return {
    files,
    async read(relPath) {
      if (!files.has(relPath)) throw new Error(`ENOENT: ${relPath}`);
      return files.get(relPath);
    },
    async write(relPath, bytes) {
      const safe = sanitizeRelativePath(relPath);
      files.set(safe, bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
      return safe;
    },
    progress() {},
  };
}

const SAMPLE_CC0_MODEL = {
  ID: "y4wdQpg767",
  Site: "pizza",
  Title: "Shiba Inu",
  Description: "Cute low-poly dog",
  Attribution: '"Shiba Inu" by Quaternius, https://poly.pizza/m/y4wdQpg767. Licence at https://creativecommons.org/publicdomain/zero/1.0/',
  Thumbnail: "https://static.poly.pizza/ba6d0ee3-bcc0-4ef0-9d3c-a3e245b41c77.webp",
  Download: "https://static.poly.pizza/ba6d0ee3-bcc0-4ef0-9d3c-a3e245b41c77.glb",
  "Tri Count": 1812,
  Creator: { Username: "Quaternius", DPURL: "https://static.poly.pizza/dp%2Favatar.jpg" },
  Uploaded: "2023-05-01T12:00:00.000Z",
  Category: "Animals",
  Tags: ["Animal", "dog"],
  Licence: "CC0 1.0",
  Animated: true,
  Orbit: { phi: "1.15921", radius: "100%", theta: "0.79624" },
};

const SAMPLE_CCBY_PSX_MODEL = {
  ID: "zV3WXbyjMf",
  Site: "psx",
  Title: "Retro CRT Monitor",
  Description: "Crunchy PSX prop",
  Attribution: '"Retro CRT Monitor" by dook, https://psx.poly.pizza/m/zV3WXbyjMf. Licence at https://creativecommons.org/licenses/by/3.0',
  Thumbnail: "https://static.poly.pizza/55abcdd7-a800-400e-bca5-95532d763ad3.webp",
  Download: "https://static.poly.pizza/55abcdd7-a800-400e-bca5-95532d763ad3.glb",
  "Tri Count": 420,
  Creator: { Username: "dook" },
  Category: "Objects",
  Tags: ["psx", "crt", "retro"],
  Licence: "CC-BY 3.0",
  Animated: false,
};

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS  ${name}`);
}

async function runMockSuite() {
  await test("normalizeSite maps poly -> pizza and supports psx", () => {
    assert.equal(normalizeSite(undefined), "pizza");
    assert.equal(normalizeSite("poly"), "pizza");
    assert.equal(normalizeSite("pizza"), "pizza");
    assert.equal(normalizeSite("psx"), "psx");
    assert.throws(() => normalizeSite("invalid"), /Invalid site/);
  });

  await test("sanitizeRelativePath blocks traversal, absolute paths, and null bytes", () => {
    assert.equal(sanitizeRelativePath("assets/models/polypizza/dog.glb"), "assets/models/polypizza/dog.glb");
    assert.throws(() => sanitizeRelativePath("../escape.glb"), /escapes the project directory/);
    assert.throws(() => sanitizeRelativePath("assets/../../escape.glb"), /escapes the project directory/);
    assert.throws(() => sanitizeRelativePath("/etc/passwd"), /project-relative/);
    assert.throws(() => sanitizeRelativePath("C:\\Windows\\system32\\bad.glb"), /project-relative/);
    assert.throws(() => sanitizeRelativePath("bad\0name.glb"), /null byte/);
  });

  await test("binary validators accept valid GLB/FBX and reject HTML error pages", () => {
    assert.equal(validateGlbBytes(makeValidGlb()).ok, true);
    assert.equal(validateFbxBytes(makeValidFbx()).ok, true);
    const html = new TextEncoder().encode("<!doctype html><html><body>403 Forbidden</body></html>");
    const glbBad = validateGlbBytes(html);
    assert.equal(glbBad.ok, false);
    assert.match(glbBad.reason, /HTML\/XML\/JSON/);
    assert.equal(validateFbxBytes(html).ok, false);
  });

  await test("searchModels sends x-auth-token to v1.1, supports site=psx and triCount filtering", async () => {
    const calls = [];
    const mockFetch = async (url, init) => {
      calls.push({ url, headers: init?.headers });
      return jsonResponse({ total: 2, results: [SAMPLE_CC0_MODEL, SAMPLE_CCBY_PSX_MODEL] });
    };

    const res = await searchModels(
      { query: "monitor", site: "psx", category: "objects", license: "cc-by", maxTris: 500, limit: 10, page: 0 },
      { fetchImpl: mockFetch, apiKey: "test-secret-key-1234", useHostSecret: false },
    );

    assert.equal(calls.length, 1);
    assert.ok(calls[0].url.startsWith(`${API_BASE}/search/monitor?`));
    assert.ok(calls[0].url.includes("site=psx"));
    assert.ok(calls[0].url.includes("Category=5"));
    assert.ok(calls[0].url.includes("License=0"));
    assert.equal(calls[0].headers["x-auth-token"], "test-secret-key-1234");
    assert.equal(res.site, "psx");
    assert.equal(res.count, 1);
    assert.equal(res.models[0].id, "zV3WXbyjMf");
    assert.equal(res.models[0].triCount, 420);
  });

  await test("getModel, getList (Draft.js description), and getUserModels (site=psx)", async () => {
    const mockFetch = async (url, init) => {
      assert.equal(init?.headers?.["x-auth-token"], "test-key-xyz");
      if (url.includes("/model/y4wdQpg767")) return jsonResponse(SAMPLE_CC0_MODEL);
      if (url.includes("/list/ILAPXeUYiS")) {
        return jsonResponse({
          Name: "Cozy Pack",
          Description: JSON.stringify({ blocks: [{ text: "Line one" }, { text: "Line two" }] }),
          Owner: { username: "Quaternius" },
          Models: [SAMPLE_CC0_MODEL],
        });
      }
      if (url.includes("/user/dook")) {
        assert.ok(url.includes("site=psx"));
        return jsonResponse({
          username: "dook",
          DPURL: "https://static.poly.pizza/dp%2Fdook.jpg",
          About: "Low poly maker",
          Socials: { Twitter: "duckpizza_", Youtube: "", Website: "https://poly.pizza" },
          models: [SAMPLE_CCBY_PSX_MODEL],
          lists: ["NSNpJGBQW3"],
        });
      }
      return new Response("Not found", { status: 404 });
    };

    const opts = { fetchImpl: mockFetch, apiKey: "test-key-xyz", useHostSecret: false };
    const model = await getModel("y4wdQpg767", opts);
    assert.equal(model.title, "Shiba Inu");
    assert.equal(model.triCount, 1812);

    const list = await getList("ILAPXeUYiS", {}, opts);
    assert.equal(list.name, "Cozy Pack");
    assert.equal(list.description, "Line one\nLine two");
    assert.equal(list.models.length, 1);

    const user = await getUserModels("dook", { site: "psx" }, opts);
    assert.equal(user.username, "dook");
    assert.equal(user.site, "psx");
    assert.equal(user.models[0].id, "zV3WXbyjMf");
  });

  await test("missing key and 401/403 errors point to poly.pizza/settings/api and never leak secret", async () => {
    const secret = "super-secret-token-do-not-leak";
    await assert.rejects(
      () => searchModels({ query: "dog" }, { apiKey: "", useHostSecret: false }),
      (err) => err.message.includes(API_SETTINGS_URL),
    );

    const reject401 = async () => new Response("Unauthorized", { status: 401 });
    await assert.rejects(
      () => getModel("y4wdQpg767", { fetchImpl: reject401, apiKey: secret, useHostSecret: false }),
      (err) => {
        assert.ok(err.message.includes(API_SETTINGS_URL));
        assert.ok(!err.message.includes(secret), "API key must never appear in error messages");
        return true;
      },
    );
  });

  await test("rate limit 429 and transient 503 retry with backoff", async () => {
    let attempts = 0;
    const flakyFetch = async () => {
      attempts++;
      if (attempts === 1) return new Response("Too Many Requests", { status: 429, headers: { "retry-after": "0" } });
      if (attempts === 2) return new Response("Service Unavailable", { status: 503 });
      return jsonResponse(SAMPLE_CC0_MODEL);
    };
    const model = await getModel("y4wdQpg767", {
      fetchImpl: flakyFetch,
      apiKey: "retry-key",
      useHostSecret: false,
      baseDelayMs: 5,
    });
    assert.equal(attempts, 3);
    assert.equal(model.id, "y4wdQpg767");
  });

  await test("downloadModel downloads GLB + JPEG thumbnail, caches by ID, handles FBX fallback, and updates CREDITS.md", async () => {
    const io = makeMemoryIo();
    let staticDownloads = 0;
    const mockFetch = async (url, init) => {
      assert.equal(init?.headers?.["x-auth-token"], "dl-secret", `x-auth-token missing on ${url}`);
      if (url.endsWith("/model/zV3WXbyjMf")) return jsonResponse(SAMPLE_CCBY_PSX_MODEL);
      if (url.endsWith("/model/y4wdQpg767")) return jsonResponse(SAMPLE_CC0_MODEL);
      if (url.endsWith(".fbx")) return new Response("<Error>NoSuchKey</Error>", { status: 403 });
      if (url.endsWith(".glb")) {
        staticDownloads++;
        return new Response(makeValidGlb(), { status: 200 });
      }
      if (url.endsWith(".jpg")) return new Response(makeValidJpeg(), { status: 200 });
      return new Response("Not Found", { status: 404 });
    };

    const opts = { fetchImpl: mockFetch, apiKey: "dl-secret", useHostSecret: false };

    // 1. Download CC-BY model requesting FBX (falls back to GLB) + JPEG thumbnail + metadata
    const first = await downloadModel(
      { id: "zV3WXbyjMf", format: "fbx", downloadThumbnail: true, saveMetadata: true },
      io,
      opts,
    );
    assert.equal(first.cached, false);
    assert.equal(first.format, "glb");
    assert.equal(first.fallbackUsed, true);
    assert.equal(first.path, "assets/models/polypizza/retro-crt-monitor-zV3WXbyjMf.glb");
    assert.equal(first.thumbnailPath, "assets/models/polypizza/retro-crt-monitor-zV3WXbyjMf.jpg");
    assert.equal(first.metadataPath, "assets/models/polypizza/retro-crt-monitor-zV3WXbyjMf.meta.json");
    assert.equal(first.creditsUpdated, true);
    assert.equal(staticDownloads, 1);

    const creditsText = new TextDecoder().decode(io.files.get("CREDITS.md"));
    assert.ok(creditsText.includes("Retro CRT Monitor"));
    assert.ok(creditsText.includes("https://creativecommons.org/licenses/by/3.0"));

    // 2. Second download of same ID hits cache (zero extra static downloads)
    const second = await downloadModel({ id: "zV3WXbyjMf", format: "glb" }, io, opts);
    assert.equal(second.cached, true);
    assert.equal(staticDownloads, 1);

    // 3. CC0 model skips mandatory CREDITS.md entry
    const cc0Res = await downloadModel({ id: "y4wdQpg767" }, io, opts);
    assert.equal(cc0Res.creditsUpdated, false);
    assert.equal(cc0Res.creditsSkippedCC0, true);
    const creditsAfterCC0 = new TextDecoder().decode(io.files.get("CREDITS.md"));
    assert.equal(creditsAfterCC0, creditsText);

    // 4. Deduplication check on mergeCreditsMarkdown
    const dupCheck = mergeCreditsMarkdown(creditsText, {
      id: "zV3WXbyjMf",
      licence: "CC-BY 3.0",
      attribution: SAMPLE_CCBY_PSX_MODEL.Attribution,
    }, first.path);
    assert.equal(dupCheck.updated, false);
  });

  await test("downloadModel rejects corrupt HTML response masquerading as GLB", async () => {
    const io = makeMemoryIo();
    const corruptFetch = async (url) => {
      if (url.includes("/model/")) return jsonResponse(SAMPLE_CC0_MODEL);
      return new Response("<html><body>Cloudflare error</body></html>", { status: 200 });
    };
    await assert.rejects(
      () => downloadModel({ id: "y4wdQpg767" }, io, { fetchImpl: corruptFetch, apiKey: "k", useHostSecret: false }),
      /failed binary GLB verification/i,
    );
  });

  console.log(`\nMock smoke suite complete: ${passed} passed, 0 failed.`);
}

async function runLiveSuiteIfConfigured() {
  const liveKey = process.env.POLY_PIZZA_API_KEY?.trim();
  if (!liveKey) {
    console.log("SKIP  Live API test (set POLY_PIZZA_API_KEY to enable).");
    return;
  }
  console.log("\nRunning live Poly Pizza API v1.1 smoke checks…");
  const search = await searchModels({ query: "tree", license: "cc0", limit: 3, site: "poly" }, { apiKey: liveKey, useHostSecret: false });
  assert.ok(search.models.length > 0, "Expected at least one live Poly Pizza search result");
  const model = await getModel(search.models[0].id, { apiKey: liveKey, useHostSecret: false });
  assert.equal(model.id, search.models[0].id);
  console.log(`PASS  Live Poly Pizza search & getModel (${model.title}, ${model.triCount} tris, ${model.licence})`);

  const psx = await searchModels({ query: "box", limit: 2, site: "psx" }, { apiKey: liveKey, useHostSecret: false });
  assert.equal(psx.site, "psx");
  console.log(`PASS  Live PSX Pizza search (${psx.count} results returned)`);
}

await runMockSuite();
await runLiveSuiteIfConfigured();
