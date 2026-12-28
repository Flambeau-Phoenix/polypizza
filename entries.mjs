// Poly Pizza API v1.1 backend entries for OhMyGame.
// Exposes polypizza_search, polypizza_get_model, polypizza_get_list, polypizza_get_user_models,
// and polypizza_download (plus a UI-only polypizza_status helper for panel/settings connectivity checks).

import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  API_SETTINGS_URL,
  CATEGORIES,
  DEFAULT_DIRECTORY,
  downloadModel,
  getList,
  getModel,
  getUserModels,
  searchModels,
} from "./lib/polypizza.mjs";

const CATEGORY_ENUM = ["all", ...CATEGORIES.map((c) => c.slug)];

async function readPluginPreferences(host) {
  if (!host?.data) return {};
  try {
    const raw = await readFile(path.join(host.data, "store.json"), "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function makeFetchOptions(host) {
  return {
    fetchImpl: (url, init) => host.fetch(url, init),
    useHostSecret: true,
    signal: host.signal,
  };
}

function formatModelLine(m) {
  const tris = m.triCount !== null ? `${m.triCount} tris` : "? tris";
  const anim = m.animated ? ", animated" : "";
  const creator = m.creator ? ` by ${m.creator}` : "";
  const siteTag = m.site === "psx" ? " [PSX]" : "";
  return `${m.id}  ${m.title}${creator}${siteTag} (${m.category}, ${tris}, ${m.licence}${anim})`;
}

export default [
  {
    name: "search",
    summary: "Search Poly Pizza (or PSX Pizza) low-poly 3D models by keyword and filters",
    description:
      "Queries Poly Pizza API v1.1 (/v1.1/search) with optional keyword, category, license (cc0/cc-by), animated flag, triangle count range, pagination, and site ('poly' default or 'psx' for PSX Pizza). Requires a Poly Pizza API key configured under Settings -> Plugins -> Poly Pizza.",
    risk: "read",
    positional: ["query"],
    input: {
      type: "object",
      properties: {
        query: {
          type: "string",
          maxLength: 200,
          description: "Search keyword, e.g. 'pine tree', 'knight', 'car'. Omit to browse using filters.",
        },
        category: {
          type: "string",
          description: `Optional category slug or index (0-11): ${CATEGORY_ENUM.join(", ")}.`,
        },
        license: {
          type: "string",
          enum: ["all", "cc0", "cc-by"],
          default: "all",
          description: "License filter: 'all', 'cc0' (CC0 1.0), or 'cc-by' (CC-BY 3.0).",
        },
        animated: {
          type: "boolean",
          description: "Set true to return only animated models, or false to exclude animated models.",
        },
        minTris: {
          type: "integer",
          minimum: 0,
          description: "Minimum triangle count (inclusive).",
        },
        maxTris: {
          type: "integer",
          minimum: 0,
          description: "Maximum triangle count (inclusive).",
        },
        site: {
          type: "string",
          enum: ["poly", "pizza", "psx"],
          default: "poly",
          description: "Model catalog: 'poly' (default, poly.pizza) or 'psx' (PSX Pizza retro low-poly models).",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 32,
          default: 24,
          description: "Maximum models per page (1-32).",
        },
        page: {
          type: "integer",
          minimum: 0,
          default: 0,
          description: "Zero-based page index.",
        },
      },
    },
    async run(input, host) {
      host.progress("Searching Poly Pizza…", 0.25);
      const result = await searchModels(input, makeFetchOptions(host));
      const header = `Found ${result.count} of ${result.total} model(s) on ${result.site === "psx" ? "PSX Pizza" : "Poly Pizza"} (page ${result.page}):`;
      const lines = result.models.map(formatModelLine);
      return {
        text: lines.length ? `${header}\n${lines.join("\n")}` : "No matching Poly Pizza models found.",
        data: result,
      };
    },
  },
  {
    name: "get_model",
    command: ["get-model"],
    summary: "Fetch full metadata for a single Poly Pizza or PSX Pizza 3D model by ID",
    description:
      "Calls Poly Pizza API v1.1 (/v1.1/model/{id}). Works for both Poly Pizza and PSX Pizza model IDs and returns full metadata, attribution, orbit, download URL, and thumbnail URL.",
    risk: "read",
    positional: ["id"],
    input: {
      type: "object",
      properties: {
        id: {
          type: "string",
          minLength: 2,
          maxLength: 64,
          description: "Poly Pizza or PSX Pizza model ID (e.g. 'y4wdQpg767').",
        },
      },
      required: ["id"],
    },
    async run(input, host) {
      host.progress(`Loading model ${input.id}…`, 0.3);
      const model = await getModel(input.id, makeFetchOptions(host));
      const lines = [
        `${model.title} (${model.id}) — ${model.site === "psx" ? "PSX Pizza" : "Poly Pizza"}`,
        `Creator: ${model.creator ?? "Unknown"} · Category: ${model.category} · Triangles: ${model.triCount ?? "Unknown"} · Animated: ${model.animated ? "Yes" : "No"}`,
        `Licence: ${model.licence}`,
        `Attribution: ${model.attribution}`,
        `URL: ${model.url}`,
      ];
      return {
        text: lines.join("\n"),
        data: model,
        links: [{ label: `Open ${model.title} on Poly Pizza`, url: model.url }],
      };
    },
  },
  {
    name: "get_list",
    command: ["get-list"],
    summary: "Fetch all models in a curated Poly Pizza list by list ID",
    description:
      "Calls Poly Pizza API v1.1 (/v1.1/list/{id}). Works for both Poly Pizza and PSX Pizza lists and returns list details plus normalized model entries.",
    risk: "read",
    positional: ["id"],
    input: {
      type: "object",
      properties: {
        id: {
          type: "string",
          minLength: 2,
          maxLength: 64,
          description: "Poly Pizza list ID (e.g. 'ILAPXeUYiS').",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 200,
          description: "Optional page size to slice large lists.",
        },
        page: {
          type: "integer",
          minimum: 0,
          default: 0,
          description: "Zero-based page index when limit is specified.",
        },
      },
      required: ["id"],
    },
    async run(input, host) {
      host.progress(`Loading Poly Pizza list ${input.id}…`, 0.3);
      const list = await getList(input.id, { limit: input.limit, page: input.page }, makeFetchOptions(host));
      const header = `List "${list.name}" (${list.id})${list.owner ? ` by ${list.owner}` : ""} — ${list.total} model(s):`;
      const lines = list.models.map(formatModelLine);
      return {
        text: lines.length ? `${header}\n${lines.join("\n")}` : `${header}\n(No models in this list.)`,
        data: list,
      };
    },
  },
  {
    name: "get_user_models",
    command: ["get-user-models"],
    summary: "Browse models uploaded by a specific Poly Pizza or PSX Pizza creator",
    description:
      "Calls Poly Pizza API v1.1 (/v1.1/user/{username}) with optional site ('poly' default or 'psx') and pagination.",
    risk: "read",
    positional: ["username"],
    input: {
      type: "object",
      properties: {
        username: {
          type: "string",
          minLength: 1,
          maxLength: 80,
          description: "Creator username on Poly Pizza (e.g. 'Quaternius' or 'dook').",
        },
        site: {
          type: "string",
          enum: ["poly", "pizza", "psx"],
          default: "poly",
          description: "Catalog site: 'poly' (default) or 'psx' for PSX Pizza uploads.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 32,
          default: 32,
          description: "Maximum models to return (1-32).",
        },
        page: {
          type: "integer",
          minimum: 0,
          default: 0,
          description: "Zero-based page index.",
        },
      },
      required: ["username"],
    },
    async run(input, host) {
      host.progress(`Loading models by ${input.username}…`, 0.3);
      const user = await getUserModels(
        input.username,
        { site: input.site, limit: input.limit, page: input.page },
        makeFetchOptions(host),
      );
      const header = `Creator ${user.username} on ${user.site === "psx" ? "PSX Pizza" : "Poly Pizza"} — ${user.count} model(s) on page ${user.page}:`;
      const lines = user.models.map(formatModelLine);
      return {
        text: lines.length ? `${header}\n${lines.join("\n")}` : `${header}\n(No models found on this page.)`,
        data: user,
      };
    },
  },
  {
    name: "download",
    summary: "Download a Poly Pizza 3D model (.glb or .fbx fallback) into the project with caching and CREDITS.md tracking",
    description:
      "Downloads a verified binary .glb (or .fbx if requested and hosted) from Poly Pizza into the active project (default assets/models/polypizza/<slug>-<id>.glb), caches by model ID to avoid duplicate downloads, optionally saves a preview thumbnail and metadata JSON, and records required CC-BY attribution in CREDITS.md.",
    risk: "write",
    scope: "project",
    positional: ["id"],
    input: {
      type: "object",
      properties: {
        id: {
          type: "string",
          minLength: 2,
          maxLength: 64,
          description: "Poly Pizza or PSX Pizza model ID to download.",
        },
        format: {
          type: "string",
          enum: ["glb", "fbx"],
          default: "glb",
          description: "Preferred model format ('glb' default; 'fbx' if hosted, otherwise falls back to 'glb' unless strictFormat is true).",
        },
        directory: {
          type: "string",
          maxLength: 180,
          description: `Project-relative destination folder (default: '${DEFAULT_DIRECTORY}').`,
        },
        filename: {
          type: "string",
          maxLength: 220,
          description: "Optional custom filename or project-relative path (e.g. 'hero-dog.glb'). Cannot escape project root.",
        },
        downloadThumbnail: {
          type: "boolean",
          description: "Also download the JPEG/WebP preview thumbnail alongside the model.",
        },
        saveMetadata: {
          type: "boolean",
          description: "Also write a companion .meta.json file with full Poly Pizza metadata.",
        },
        updateCredits: {
          type: "boolean",
          default: true,
          description: "Append/update CREDITS.md for CC-BY models (CC0 1.0 skips mandatory entries).",
        },
        includeOptionalCredits: {
          type: "boolean",
          default: false,
          description: "When true, also records CC0 1.0 models in an optional credits section.",
        },
        strictFormat: {
          type: "boolean",
          default: false,
          description: "When true with format='fbx', fail instead of falling back to .glb if .fbx is unavailable.",
        },
        force: {
          type: "boolean",
          default: false,
          description: "Bypass the model-ID cache and re-download from Poly Pizza.",
        },
      },
      required: ["id"],
    },
    examples: [
      {
        about: "Download a CC0 Shiba Inu GLB with preview thumbnail into the default folder",
        input: { id: "y4wdQpg767", downloadThumbnail: true },
      },
    ],
    async run(input, host) {
      const prefs = await readPluginPreferences(host);
      const mergedInput = {
        ...input,
        directory: input.directory || prefs.defaultDirectory || DEFAULT_DIRECTORY,
        downloadThumbnail: input.downloadThumbnail ?? Boolean(prefs.defaultDownloadThumbnail),
        saveMetadata: input.saveMetadata ?? Boolean(prefs.defaultSaveMetadata),
      };

      const io = {
        read: (relPath) => host.read(relPath),
        write: (relPath, bytes) => host.write(relPath, bytes),
        progress: (msg, frac) => host.progress(msg, frac),
      };

      const result = await downloadModel(mergedInput, io, makeFetchOptions(host));

      const notes = [];
      if (result.cached) {
        notes.push(`Cache hit: reused existing ${result.path} (${result.bytes} bytes).`);
      } else {
        notes.push(`Downloaded "${result.title}" (${result.format.toUpperCase()}, ${result.bytes} bytes) -> ${result.path}.`);
      }
      if (result.fallbackUsed) {
        notes.push("Note: .fbx was not hosted for this model on Poly Pizza; downloaded .glb instead.");
      }
      if (result.thumbnailPath) {
        notes.push(`Thumbnail saved: ${result.thumbnailPath}`);
      }
      if (result.metadataPath) {
        notes.push(`Metadata saved: ${result.metadataPath}`);
      }
      if (result.creditsUpdated) {
        notes.push(`CREDITS.md updated: ${result.attribution}`);
      } else if (result.creditsSkippedCC0) {
        notes.push(`License: ${result.licence} (no mandatory CREDITS.md entry required).`);
      } else {
        notes.push(`License: ${result.licence}. Attribution: ${result.attribution}`);
      }

      const files = [result.path, result.thumbnailPath, result.metadataPath].filter(Boolean);
      return {
        text: notes.join("\n"),
        data: result,
        files,
        links: [{ label: `Open on Poly Pizza`, url: result.url }],
      };
    },
  },
  {
    name: "status",
    summary: "Check Poly Pizza API key connectivity for plugin pages",
    risk: "read",
    agents: false,
    input: {
      type: "object",
      properties: {
        test: {
          type: "boolean",
          default: true,
          description: "Run a lightweight authenticated API check against api.poly.pizza/v1.1.",
        },
      },
    },
    async run(input, host) {
      if (input.test === false) {
        return {
          text: `Configure your key at ${API_SETTINGS_URL}`,
          data: { ok: false, settingsUrl: API_SETTINGS_URL },
        };
      }
      try {
        const probe = await searchModels({ query: "tree", limit: 1, page: 0, site: "poly" }, makeFetchOptions(host));
        return {
          text: `Connected to Poly Pizza API v1.1 (${probe.total} sample matches reachable).`,
          data: { ok: true, totalSample: probe.total, settingsUrl: API_SETTINGS_URL },
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          text: message,
          data: { ok: false, error: message, settingsUrl: API_SETTINGS_URL },
        };
      }
    },
  },
];
