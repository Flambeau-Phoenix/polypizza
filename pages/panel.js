// Poly Pizza project panel controller.
// Integrates with polypizza_search, polypizza_get_list, polypizza_get_user_models, and polypizza_download.

const STARTER_SHOWCASE = [
  {
    id: "y4wdQpg767",
    title: "Shiba Inu",
    creator: "Quaternius",
    triCount: 1812,
    category: "Animals",
    tags: ["Animal", "dog"],
    licence: "CC0 1.0",
    animated: true,
    site: "poly",
    thumbnailUrl: "https://static.poly.pizza/ba6d0ee3-bcc0-4ef0-9d3c-a3e245b41c77.webp",
    downloadUrl: "https://static.poly.pizza/ba6d0ee3-bcc0-4ef0-9d3c-a3e245b41c77.glb",
    url: "https://poly.pizza/m/y4wdQpg767",
    attribution: '"Shiba Inu" by Quaternius, https://poly.pizza/m/y4wdQpg767. Licence at https://creativecommons.org/publicdomain/zero/1.0/',
  },
  {
    id: "tQdzbZ1Cmw",
    title: "Stag",
    creator: "Quaternius",
    triCount: 1933,
    category: "Animals",
    tags: ["Elk", "Deer"],
    licence: "CC0 1.0",
    animated: true,
    site: "poly",
    thumbnailUrl: "https://static.poly.pizza/a9c69fbc-bf7c-4585-9a49-a82e0be1ac6b.webp",
    downloadUrl: "https://static.poly.pizza/a9c69fbc-bf7c-4585-9a49-a82e0be1ac6b.glb",
    url: "https://poly.pizza/m/tQdzbZ1Cmw",
    attribution: '"Stag" by Quaternius, https://poly.pizza/m/tQdzbZ1Cmw. Licence at https://creativecommons.org/publicdomain/zero/1.0/',
  },
  {
    id: "wcWiuEqwzq",
    title: "Husky",
    creator: "Quaternius",
    triCount: 1822,
    category: "Animals",
    tags: ["dog", "snow"],
    licence: "CC0 1.0",
    animated: true,
    site: "poly",
    thumbnailUrl: "https://static.poly.pizza/611d25c7-430f-4bb5-ab2c-d8f5f3cb9712.webp",
    downloadUrl: "https://static.poly.pizza/611d25c7-430f-4bb5-ab2c-d8f5f3cb9712.glb",
    url: "https://poly.pizza/m/wcWiuEqwzq",
    attribution: '"Husky" by Quaternius, https://poly.pizza/m/wcWiuEqwzq. Licence at https://creativecommons.org/publicdomain/zero/1.0/',
  },
  {
    id: "zV3WXbyjMf",
    title: "Katana",
    creator: "dook",
    triCount: 332,
    category: "Weapons",
    tags: ["sword", "katana"],
    licence: "CC-BY 3.0",
    animated: false,
    site: "poly",
    thumbnailUrl: "https://static.poly.pizza/55abcdd7-a800-400e-bca5-95532d763ad3.webp",
    downloadUrl: "https://static.poly.pizza/55abcdd7-a800-400e-bca5-95532d763ad3.glb",
    url: "https://poly.pizza/m/zV3WXbyjMf",
    attribution: '"Katana" by dook, https://poly.pizza/m/zV3WXbyjMf. Licence at https://creativecommons.org/licenses/by/3.0',
  },
  {
    id: "LtrzDvRya9",
    title: "Fire Extinguisher",
    creator: "dook",
    triCount: 692,
    category: "Objects",
    tags: ["Extinguisher", "prop"],
    licence: "CC-BY 3.0",
    animated: false,
    site: "poly",
    thumbnailUrl: "https://static.poly.pizza/30244587-f6af-4700-9a4e-d8f5f3cb9712.webp".replace("d8f5f3cb9712", "d8f9338f5a20"),
    downloadUrl: "https://static.poly.pizza/30244587-f6af-4700-9a4e-d8f9338f5a20.glb",
    url: "https://poly.pizza/m/LtrzDvRya9",
    attribution: '"Fire Extinguisher" by dook, https://poly.pizza/m/LtrzDvRya9. Licence at https://creativecommons.org/licenses/by/3.0',
  },
  {
    id: "vIhmiBqBtr",
    title: "Fox Hat",
    creator: "J-Toastie",
    triCount: 982,
    category: "Objects",
    tags: ["Fox", "Hat"],
    licence: "CC-BY 3.0",
    animated: false,
    site: "poly",
    thumbnailUrl: "https://static.poly.pizza/de759e7b-7be7-4033-9b00-3c0155f41506.webp",
    downloadUrl: "https://static.poly.pizza/de759e7b-7be7-4033-9b00-3c0155f41506.glb",
    url: "https://poly.pizza/m/vIhmiBqBtr",
    attribution: '"Fox Hat" by J-Toastie, https://poly.pizza/m/vIhmiBqBtr. Licence at https://creativecommons.org/licenses/by/3.0',
  },
];

const TEXT = {
  en: {
    searchPlaceholder: "Search low-poly 3D models…",
    listPlaceholder: "Enter list ID, e.g. ILAPXeUYiS",
    userPlaceholder: "Enter creator username, e.g. Quaternius",
    searchAria: "Search Poly Pizza",
    filters: "Filters",
    modeLabel: "Browse mode",
    modes: { search: "Keyword search", list: "Curated list ID", user: "Creator username" },
    categoryLabel: "Category",
    categories: {
      all: "All categories",
      food: "Food & Drink",
      clutter: "Clutter",
      weapons: "Weapons",
      transport: "Transport",
      furniture: "Furniture & Decor",
      objects: "Objects",
      nature: "Nature",
      animals: "Animals",
      buildings: "Buildings",
      characters: "People & Characters",
      scenes: "Scenes & Levels",
      other: "Other",
    },
    licenseLabel: "License",
    licenses: { all: "All licenses", cc0: "CC0 1.0 (No credit needed)", "cc-by": "CC-BY (Auto-credited)" },
    trisLabel: "Max triangles",
    tris: { any: "Any triangle count", "500": "≤ 500 tris", "1500": "≤ 1,500 tris", "5000": "≤ 5,000 tris", "15000": "≤ 15,000 tris" },
    animatedLabel: "Animated models only",
    reset: "Reset",
    apply: "Apply",
    setupTitle: "Add your Poly Pizza API key",
    setupBadge: "Key required",
    setupCopy:
      "Open Settings → Plugins → Poly Pizza and paste your free API key to enable live search, PSX Pizza browsing, and direct GLB downloads. Below is an interactive starter showcase.",
    retryLive: "Retry connection",
    copyCli: "Copy CLI command",
    copiedCli: "Copied CLI command",
    getApiKey: "Get free API key ↗",
    previewChip: "Starter preview",
    psxChip: "PSX Pizza",
    polyChip: "Poly Pizza",
    loading: "Loading models…",
    empty: "No matching models found. Try another keyword or broaden filters.",
    loadMore: "Load more",
    retry: "Retry",
    countLabel: (shown, total) => (total > shown ? `${shown} of ${total.toLocaleString()}` : `${shown} models`),
    trisShort: (n) => (n === null || n === undefined ? "— tris" : n >= 1000 ? `${(n / 1000).toFixed(1)}k tris` : `${n} tris`),
    animBadge: "Anim",
    add: "Add to project",
    adding: "Downloading…",
    added: (path, cached) => (cached ? `Reused cached ${path}` : `Saved to ${path}`),
    sendToChat: "Send to chat",
    sentToChat: "Attached model reference to chat",
    thumbToggle: "+ Thumbnail",
    open: "Poly Pizza ↗",
    close: "Close inspector",
    menuAdd: "Download GLB to project",
    menuAddThumb: "Download GLB + thumbnail",
    menuChat: "Send to chat",
    menuCopyId: "Copy model ID",
    menuCopyAttrib: "Copy attribution",
    copiedId: "Copied model ID",
    copiedAttrib: "Copied attribution",
    cc0Note: "CC0 1.0 — Public domain, no mandatory CREDITS.md entry required.",
  },
  "zh-CN": {
    searchPlaceholder: "搜索低多边形 3D 模型…",
    listPlaceholder: "输入列表 ID，如 ILAPXeUYiS",
    userPlaceholder: "输入作者用户名，如 Quaternius",
    searchAria: "搜索 Poly Pizza",
    filters: "筛选",
    modeLabel: "浏览模式",
    modes: { search: "关键词搜索", list: "按列表 ID", user: "按作者用户名" },
    categoryLabel: "分类",
    categories: {
      all: "全部分类",
      food: "食物与饮品",
      clutter: "杂物道具",
      weapons: "武器装备",
      transport: "交通工具",
      furniture: "家具装饰",
      objects: "物品物件",
      nature: "自然植物",
      animals: "动物生物",
      buildings: "建筑结构",
      characters: "人物角色",
      scenes: "场景关卡",
      other: "其他",
    },
    licenseLabel: "协议",
    licenses: { all: "全部协议", cc0: "CC0 1.0（无需署名）", "cc-by": "CC-BY（自动署名）" },
    trisLabel: "最大面数",
    tris: { any: "不限面数", "500": "≤ 500 面", "1500": "≤ 1,500 面", "5000": "≤ 5,000 面", "15000": "≤ 15,000 面" },
    animatedLabel: "仅看带动画模型",
    reset: "重置",
    apply: "应用",
    setupTitle: "请配置 Poly Pizza API 密钥",
    setupBadge: "需要密钥",
    setupCopy:
      "前往「设置 → 插件 → Poly Pizza」填写免费 API 密钥，即可启用实时搜索、PSX Pizza 复古库与一键下载 GLB。下方为可交互示例预览。",
    retryLive: "重新连接",
    copyCli: "复制 CLI 命令",
    copiedCli: "已复制 CLI 命令",
    getApiKey: "免费获取密钥 ↗",
    previewChip: "示例预览",
    psxChip: "PSX Pizza",
    polyChip: "Poly Pizza",
    loading: "正在加载模型…",
    empty: "没有找到匹配的模型，试试更换关键词或放宽筛选条件。",
    loadMore: "加载更多",
    retry: "重试",
    countLabel: (shown, total) => (total > shown ? `已显示 ${shown} / ${total.toLocaleString()}` : `共 ${shown} 个模型`),
    trisShort: (n) => (n === null || n === undefined ? "— 面" : n >= 1000 ? `${(n / 1000).toFixed(1)}k 面` : `${n} 面`),
    animBadge: "动画",
    add: "导入项目",
    adding: "正在下载…",
    added: (path, cached) => (cached ? `已复用缓存 ${path}` : `已保存到 ${path}`),
    sendToChat: "发送到对话",
    sentToChat: "已将模型信息附加到对话",
    thumbToggle: "+ 缩略图",
    open: "打开主页 ↗",
    close: "关闭详情",
    menuAdd: "下载 GLB 到项目",
    menuAddThumb: "下载 GLB + 缩略图",
    menuChat: "发送到对话",
    menuCopyId: "复制模型 ID",
    menuCopyAttrib: "复制署名文本",
    copiedId: "已复制模型 ID",
    copiedAttrib: "已复制署名文本",
    cc0Note: "CC0 1.0 公共领域协议，无需在 CREDITS.md 中强制署名。",
  },
};

const t = TEXT[document.documentElement.lang] ?? TEXT.en;

const el = {
  query: document.getElementById("query"),
  site: document.getElementById("site"),
  filtersPopover: document.getElementById("filters-popover"),
  filtersLabel: document.getElementById("filters-label"),
  filtersDot: document.getElementById("filters-dot"),
  mode: document.getElementById("mode"),
  category: document.getElementById("category"),
  license: document.getElementById("license"),
  maxTris: document.getElementById("max-tris"),
  animated: document.getElementById("animated"),
  resetFilters: document.getElementById("reset-filters"),
  applyFilters: document.getElementById("apply-filters"),
  setupBanner: document.getElementById("setup-banner"),
  setupTitle: document.getElementById("setup-title"),
  setupBadge: document.getElementById("setup-badge"),
  setupCopy: document.getElementById("setup-copy"),
  retryLive: document.getElementById("retry-live"),
  copyCli: document.getElementById("copy-cli"),
  setupLink: document.getElementById("setup-link"),
  metaBar: document.getElementById("meta-bar"),
  metaLeft: document.getElementById("meta-left"),
  metaCount: document.getElementById("meta-count"),
  gallery: document.getElementById("gallery"),
  galleryFooter: document.getElementById("gallery-footer"),
  inspector: document.getElementById("inspector"),
  inspectorImg: document.getElementById("inspector-img"),
  inspectorTitle: document.getElementById("inspector-title"),
  inspectorMeta: document.getElementById("inspector-meta"),
  inspectorAttrib: document.getElementById("inspector-attrib"),
  inspectorClose: document.getElementById("inspector-close"),
  btnDownload: document.getElementById("btn-download"),
  btnChat: document.getElementById("btn-chat"),
  downloadFormat: document.getElementById("download-format"),
  optThumb: document.getElementById("opt-thumb"),
  inspectorOpen: document.getElementById("inspector-open"),
  inspectorStatus: document.getElementById("inspector-status"),
};

function populateSelect(selectEl, entries, selectedValue) {
  selectEl.replaceChildren(
    ...Object.entries(entries).map(([value, label]) => new Option(label, value, value === selectedValue, value === selectedValue)),
  );
  selectEl.value = selectedValue;
}

// Initialize localized labels & controls.
el.query.setAttribute("aria-label", t.searchAria);
el.filtersLabel.textContent = t.filters;
el.mode.setAttribute("label", t.modeLabel);
el.category.setAttribute("label", t.categoryLabel);
el.license.setAttribute("label", t.licenseLabel);
el.maxTris.setAttribute("label", t.trisLabel);
el.animated.setAttribute("label", t.animatedLabel);
el.resetFilters.textContent = t.reset;
el.applyFilters.textContent = t.apply;
el.setupTitle.textContent = t.setupTitle;
el.setupBadge.textContent = t.setupBadge;
el.setupCopy.textContent = t.setupCopy;
el.retryLive.textContent = t.retryLive;
el.copyCli.textContent = t.copyCli;
el.setupLink.textContent = t.getApiKey;
el.btnChat.textContent = t.sendToChat;
el.optThumb.setAttribute("label", t.thumbToggle);
el.inspectorOpen.textContent = t.open;
el.inspectorClose.setAttribute("aria-label", t.close);

populateSelect(el.mode, t.modes, "search");
populateSelect(el.category, t.categories, "all");
populateSelect(el.license, t.licenses, "all");
populateSelect(el.maxTris, t.tris, "any");

let state = {
  mode: "search",
  site: "poly",
  query: "",
  category: "all",
  license: "all",
  maxTris: "any",
  animated: false,
  downloadThumbnail: false,
  page: 0,
  total: 0,
  hasMore: false,
  previewMode: false,
  models: [],
};

let requestToken = 0;
let selectedModel = null;
let downloadingId = null;
let keyVerified = false;
const feedbackById = new Map();

function isCC0(licence) {
  return /^cc0\b/i.test(String(licence ?? ""));
}

function isAuthErrorMessage(msg) {
  return /api key|401|403|not configured|poly\.pizza\/settings\/api|secret/i.test(String(msg ?? ""));
}

function updatePlaceholder() {
  if (state.mode === "list") el.query.setAttribute("placeholder", t.listPlaceholder);
  else if (state.mode === "user") el.query.setAttribute("placeholder", t.userPlaceholder);
  else el.query.setAttribute("placeholder", t.searchPlaceholder);
}

function countActiveFilters() {
  let n = 0;
  if (state.mode !== "search") n++;
  if (state.category !== "all") n++;
  if (state.license !== "all") n++;
  if (state.maxTris !== "any") n++;
  if (state.animated) n++;
  return n;
}

function syncFilterIndicators() {
  const active = countActiveFilters();
  el.filtersDot.hidden = active === 0;
  updatePlaceholder();
}

function persistFilters() {
  void omg.store.set("panelState", {
    mode: state.mode,
    site: state.site,
    query: state.query,
    category: state.category,
    license: state.license,
    maxTris: state.maxTris,
    animated: state.animated,
    downloadThumbnail: state.downloadThumbnail,
  });
}

function publishPanelState() {
  const summary = selectedModel
    ? `Selected Poly Pizza model "${selectedModel.title}" (id ${selectedModel.id}, ${selectedModel.licence}, ${selectedModel.site})`
    : `Browsing ${state.site === "psx" ? "PSX Pizza" : "Poly Pizza"}${state.query ? ` for "${state.query}"` : ""}`;
  omg.state(summary, {
    site: state.site,
    mode: state.mode,
    query: state.query,
    previewMode: state.previewMode,
    selected: selectedModel
      ? {
          id: selectedModel.id,
          title: selectedModel.title,
          creator: selectedModel.creator,
          triCount: selectedModel.triCount,
          licence: selectedModel.licence,
          site: selectedModel.site,
          url: selectedModel.url,
        }
      : null,
  });
}

function dragPayload(model) {
  const tris = model.triCount !== null ? `${model.triCount} tris` : "";
  const meta = [model.creator ? `by ${model.creator}` : "", model.licence, tris, model.site === "psx" ? "PSX Pizza" : "Poly Pizza"]
    .filter(Boolean)
    .join(", ");
  return {
    name: model.title,
    text: `Poly Pizza 3D model: ${model.title} (id: ${model.id}, ${meta}, ${model.url}) — download via polypizza_download`,
  };
}

function reportFeedback(model, text, tone = "neutral") {
  feedbackById.set(model.id, { text, tone });
  if (selectedModel?.id === model.id) syncInspector();
}

function syncInspector() {
  if (!selectedModel) {
    el.inspector.hidden = true;
    return;
  }
  const m = selectedModel;
  const busy = downloadingId === m.id;
  el.inspectorTitle.textContent = m.title;
  el.inspectorMeta.textContent = [
    m.creator,
    m.category,
    t.trisShort(m.triCount),
    m.licence,
    m.site === "psx" ? "PSX" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  if (m.thumbnailUrl) {
    el.inspectorImg.src = m.thumbnailUrl;
    el.inspectorImg.hidden = false;
  } else {
    el.inspectorImg.removeAttribute("src");
    el.inspectorImg.hidden = true;
  }

  el.inspectorAttrib.textContent = isCC0(m.licence) ? t.cc0Note : m.attribution;
  el.btnDownload.textContent = busy ? t.adding : t.add;
  el.btnDownload.disabled = downloadingId !== null;
  el.inspectorOpen.href = m.url;

  const note = feedbackById.get(m.id);
  el.inspectorStatus.textContent = note?.text ?? "";
  el.inspectorStatus.className =
    note?.tone === "error"
      ? "inspector-status error"
      : note?.tone === "ok"
        ? "inspector-status ok"
        : "inspector-status";

  el.inspector.hidden = false;
}

function selectModel(model, cardEl) {
  selectedModel = model;
  for (const card of el.gallery.querySelectorAll("button.model-card.selected")) {
    card.classList.remove("selected");
  }
  cardEl?.classList.add("selected");
  syncInspector();
  publishPanelState();
}

async function runDownload(model, overrides = {}) {
  if (!model || downloadingId !== null) return;
  downloadingId = model.id;
  feedbackById.delete(model.id);
  syncInspector();
  try {
    const result = await omg.call(
      "polypizza_download",
      {
        id: model.id,
        format: overrides.format ?? (el.downloadFormat.value || "glb"),
        downloadThumbnail: overrides.downloadThumbnail ?? Boolean(el.optThumb.checked),
      },
      ({ message }) => {
        if (message) reportFeedback(model, message, "neutral");
      },
    );
    const saved = result.data?.path ?? result.files?.[0] ?? model.title;
    reportFeedback(model, t.added(saved, Boolean(result.data?.cached)), "ok");
  } catch (err) {
    reportFeedback(model, err instanceof Error ? err.message : String(err), "error");
  } finally {
    downloadingId = null;
    syncInspector();
  }
}

async function sendToChat(model) {
  if (!model) return;
  try {
    await omg.attach(dragPayload(model));
    reportFeedback(model, t.sentToChat, "ok");
  } catch (err) {
    reportFeedback(model, err instanceof Error ? err.message : String(err), "error");
  }
}

async function copyText(model, value, doneMsg) {
  try {
    await omg.copy(String(value));
    if (model) reportFeedback(model, doneMsg, "ok");
  } catch (err) {
    if (model) reportFeedback(model, err instanceof Error ? err.message : String(err), "error");
  }
}

function renderMetaBar() {
  el.metaLeft.replaceChildren();
  const chips = [];
  if (state.previewMode) {
    chips.push({ label: t.previewChip, brand: true });
  } else {
    chips.push({ label: state.site === "psx" ? t.psxChip : t.polyChip, brand: state.site === "psx" });
  }
  if (state.mode !== "search") chips.push({ label: t.modes[state.mode] });
  if (state.category !== "all") chips.push({ label: t.categories[state.category] ?? state.category });
  if (state.license !== "all") chips.push({ label: state.license.toUpperCase() });
  if (state.maxTris !== "any") chips.push({ label: t.tris[state.maxTris] });
  if (state.animated) chips.push({ label: t.animBadge });

  for (const item of chips) {
    const span = document.createElement("span");
    span.className = item.brand ? "chip brand" : "chip";
    span.textContent = item.label;
    el.metaLeft.append(span);
  }
  el.metaCount.textContent = t.countLabel(state.models.length, state.total || state.models.length);
  el.metaBar.hidden = state.models.length === 0;
}

function createCard(model) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "model-card";
  if (selectedModel?.id === model.id) card.classList.add("selected");

  const thumb = document.createElement("div");
  thumb.className = "thumb";
  if (model.thumbnailUrl) {
    const img = new Image();
    img.src = model.thumbnailUrl;
    img.alt = "";
    img.loading = "lazy";
    img.draggable = false;
    img.referrerPolicy = "no-referrer";
    thumb.append(img);
  } else {
    const fb = document.createElement("div");
    fb.className = "thumb-fallback";
    fb.textContent = "3D";
    thumb.append(fb);
  }

  const info = document.createElement("div");
  info.className = "card-info";

  const title = document.createElement("div");
  title.className = "card-title";
  title.textContent = model.title;

  const sub = document.createElement("div");
  sub.className = "card-sub";
  sub.textContent = [model.creator, t.trisShort(model.triCount)].filter(Boolean).join(" · ");

  const pills = document.createElement("div");
  pills.className = "pill-row";

  const licPill = document.createElement("span");
  const cc0 = isCC0(model.licence);
  licPill.className = cc0 ? "pill cc0" : "pill";
  licPill.textContent = cc0 ? "CC0" : "CC-BY";
  pills.append(licPill);

  if (model.animated) {
    const animPill = document.createElement("span");
    animPill.className = "pill anim";
    animPill.textContent = t.animBadge;
    pills.append(animPill);
  }
  if (model.site === "psx") {
    const psxPill = document.createElement("span");
    psxPill.className = "pill psx";
    psxPill.textContent = "PSX";
    pills.append(psxPill);
  }

  info.append(title, sub, pills);
  card.append(thumb, info);

  card.addEventListener("click", () => selectModel(model, card));
  card.addEventListener("contextmenu", (event) => {
    selectModel(model, card);
    omg.menu(event, [
      { label: t.menuAdd, onSelect: () => void runDownload(model, { format: "glb", downloadThumbnail: false }) },
      { label: t.menuAddThumb, onSelect: () => void runDownload(model, { format: "glb", downloadThumbnail: true }) },
      { label: t.menuChat, onSelect: () => void sendToChat(model) },
      { label: t.menuCopyId, onSelect: () => void copyText(model, model.id, t.copiedId) },
      { label: t.menuCopyAttrib, onSelect: () => void copyText(model, model.attribution, t.copiedAttrib) },
    ]);
  });
  omg.drag(card, () => dragPayload(model));
  return card;
}

function renderStarterPreview() {
  state.previewMode = true;
  const q = state.query.trim().toLowerCase();
  const maxT = state.maxTris !== "any" ? Number(state.maxTris) : null;
  let items = STARTER_SHOWCASE.slice();
  if (q) {
    items = items.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.creator.toLowerCase().includes(q) ||
        m.tags.some((tag) => tag.toLowerCase().includes(q)),
    );
  }
  if (state.license === "cc0") items = items.filter((m) => isCC0(m.licence));
  if (state.license === "cc-by") items = items.filter((m) => !isCC0(m.licence));
  if (state.animated) items = items.filter((m) => m.animated);
  if (maxT !== null) items = items.filter((m) => m.triCount <= maxT);
  if (!items.length) items = STARTER_SHOWCASE.slice();

  state.models = items;
  state.total = items.length;
  state.hasMore = false;

  el.setupBanner.hidden = false;
  el.gallery.replaceChildren(...items.map(createCard));
  el.galleryFooter.replaceChildren();
  renderMetaBar();
  publishPanelState();
}

async function fetchModels({ append = false, recheckKey = false } = {}) {
  const token = ++requestToken;
  if (!keyVerified || recheckKey) {
    try {
      const check = await omg.call("polypizza_status", { test: true });
      if (token !== requestToken) return;
      keyVerified = Boolean(check?.data?.ok);
    } catch {
      if (token !== requestToken) return;
      keyVerified = false;
    }
    if (!keyVerified) {
      renderStarterPreview();
      return;
    }
  }

  const targetPage = append ? state.page + 1 : 0;
  if (!append) {
    state.page = 0;
    state.models = [];
    el.gallery.replaceChildren();
  }
  el.galleryFooter.textContent = t.loading;

  try {
    let items = [];
    let total = 0;
    let hasMore = false;

    if (state.mode === "list") {
      const listId = state.query.trim();
      if (!listId) {
        el.galleryFooter.textContent = t.listPlaceholder;
        el.metaBar.hidden = true;
        return;
      }
      const res = await omg.call("polypizza_get_list", { id: listId, limit: 24, page: targetPage });
      if (token !== requestToken) return;
      items = Array.isArray(res.data?.models) ? res.data.models : [];
      total = Number(res.data?.total ?? items.length);
      hasMore = (targetPage + 1) * 24 < total;
    } else if (state.mode === "user") {
      const username = state.query.trim();
      if (!username) {
        el.galleryFooter.textContent = t.userPlaceholder;
        el.metaBar.hidden = true;
        return;
      }
      const res = await omg.call("polypizza_get_user_models", {
        username,
        site: state.site,
        limit: 24,
        page: targetPage,
      });
      if (token !== requestToken) return;
      items = Array.isArray(res.data?.models) ? res.data.models : [];
      total = items.length;
      hasMore = items.length >= 24;
    } else {
      const input = {
        site: state.site,
        limit: 24,
        page: targetPage,
      };
      if (state.query.trim()) input.query = state.query.trim();
      if (state.category !== "all") input.category = state.category;
      if (state.license !== "all") input.license = state.license;
      if (state.animated) input.animated = true;
      if (state.maxTris !== "any") input.maxTris = Number(state.maxTris);

      const res = await omg.call("polypizza_search", input);
      if (token !== requestToken) return;
      items = Array.isArray(res.data?.models) ? res.data.models : [];
      total = Number(res.data?.total ?? items.length);
      hasMore = Boolean(res.data?.hasMore);
    }

    state.previewMode = false;
    state.page = targetPage;
    state.total = total;
    state.hasMore = hasMore;
    state.models = append ? [...state.models, ...items] : items;
    el.setupBanner.hidden = true;

    for (const model of items) {
      el.gallery.append(createCard(model));
    }

    el.galleryFooter.replaceChildren();
    if (!state.models.length) {
      el.galleryFooter.textContent = t.empty;
    } else if (state.hasMore) {
      const moreBtn = document.createElement("omg-button");
      moreBtn.size = "sm";
      moreBtn.textContent = t.loadMore;
      moreBtn.addEventListener("click", () => void fetchModels({ append: true }));
      el.galleryFooter.append(moreBtn);
    }
    renderMetaBar();
    publishPanelState();
  } catch (err) {
    if (token !== requestToken) return;
    const msg = err instanceof Error ? err.message : String(err);
    if (!append && isAuthErrorMessage(msg)) {
      renderStarterPreview();
      return;
    }
    const errEl = document.createElement("div");
    errEl.className = "error-box";
    errEl.textContent = msg;
    const retryBtn = document.createElement("omg-button");
    retryBtn.size = "sm";
    retryBtn.textContent = t.retry;
    retryBtn.addEventListener("click", () => void fetchModels({ append }));
    el.galleryFooter.replaceChildren(errEl, retryBtn);
  }
}

// Event wiring
let debounceTimer;
el.query.addEventListener("input", () => {
  state.query = el.query.value;
  persistFilters();
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => void fetchModels({ append: false }), 320);
});

el.site.addEventListener("change", () => {
  state.site = el.site.value === "psx" ? "psx" : "poly";
  persistFilters();
  void fetchModels({ append: false });
});

el.applyFilters.addEventListener("click", () => {
  state.mode = el.mode.value || "search";
  state.category = el.category.value || "all";
  state.license = el.license.value || "all";
  state.maxTris = el.maxTris.value || "any";
  state.animated = Boolean(el.animated.checked);
  el.filtersPopover.open = false;
  syncFilterIndicators();
  persistFilters();
  void fetchModels({ append: false });
});

el.resetFilters.addEventListener("click", () => {
  state.mode = "search";
  state.category = "all";
  state.license = "all";
  state.maxTris = "any";
  state.animated = false;
  el.mode.value = "search";
  el.category.value = "all";
  el.license.value = "all";
  el.maxTris.value = "any";
  el.animated.checked = false;
  el.filtersPopover.open = false;
  syncFilterIndicators();
  persistFilters();
  void fetchModels({ append: false });
});

el.retryLive.addEventListener("click", () => void fetchModels({ append: false, recheckKey: true }));
el.copyCli.addEventListener("click", async () => {
  try {
    await omg.copy("omg plugin config polypizza apiKey <YOUR_API_KEY>");
    el.copyCli.textContent = t.copiedCli;
    setTimeout(() => {
      el.copyCli.textContent = t.copyCli;
    }, 1800);
  } catch {}
});

el.inspectorClose.addEventListener("click", () => {
  selectedModel = null;
  for (const card of el.gallery.querySelectorAll("button.model-card.selected")) {
    card.classList.remove("selected");
  }
  syncInspector();
  publishPanelState();
});

el.btnDownload.addEventListener("click", () => void runDownload(selectedModel));
el.btnChat.addEventListener("click", () => void sendToChat(selectedModel));
el.optThumb.addEventListener("change", () => {
  state.downloadThumbnail = Boolean(el.optThumb.checked);
  persistFilters();
});

// Hydrate saved preferences from omg.store before initial load.
try {
  const [savedPanel, defaultSite, defaultLicense, defaultThumb] = await Promise.all([
    omg.store.get("panelState"),
    omg.store.get("defaultSite"),
    omg.store.get("defaultLicense"),
    omg.store.get("defaultDownloadThumbnail"),
  ]);
  if (savedPanel && typeof savedPanel === "object") {
    state.mode = savedPanel.mode || "search";
    state.site = savedPanel.site === "psx" ? "psx" : "poly";
    state.query = typeof savedPanel.query === "string" ? savedPanel.query : "";
    state.category = savedPanel.category || "all";
    state.license = savedPanel.license || "all";
    state.maxTris = savedPanel.maxTris || "any";
    state.animated = Boolean(savedPanel.animated);
    state.downloadThumbnail = Boolean(savedPanel.downloadThumbnail);
  } else {
    if (defaultSite === "psx") state.site = "psx";
    if (defaultLicense === "cc0" || defaultLicense === "cc-by") state.license = defaultLicense;
    if (defaultThumb === true) state.downloadThumbnail = true;
  }
} catch {}

await Promise.resolve();
el.query.value = state.query;
el.site.value = state.site;
el.mode.value = state.mode;
el.category.value = state.category;
el.license.value = state.license;
el.maxTris.value = state.maxTris;
el.animated.checked = state.animated;
el.optThumb.checked = state.downloadThumbnail;
syncFilterIndicators();
void fetchModels({ append: false });
