// Poly Pizza settings page controller.
// Pairs with OhMyGame's built-in encrypted secret input (secrets.apiKey) in Settings -> Plugins -> Poly Pizza.

const TEXT = {
  en: {
    authTitle: "API Key & Connection",
    authDesc:
      "Enter your Poly Pizza API key in the encrypted Poly Pizza API Key setting above (or via CLI below). The key is sent only in x-auth-token to api.poly.pizza and static.poly.pizza, and works for both Poly Pizza and PSX Pizza.",
    statusIdle: "Not tested",
    statusTesting: "Testing…",
    statusOk: "Connected",
    statusNeedKey: "Key needed",
    btnTest: "Test API key",
    btnCopy: "Copy CLI",
    copied: "Copied",
    apiLink: "poly.pizza/settings/api ↗",
    prefsTitle: "Default Browse & Download",
    saved: "Saved",
    siteLabel: "Default catalog",
    dirLabel: "Download directory",
    dirPlaceholder: "assets/models/polypizza",
    licenseLabel: "Default license filter",
    licenses: { all: "All licenses", cc0: "CC0 1.0 only", "cc-by": "CC-BY only" },
    thumbLabel: "Download preview thumbnail alongside model",
    metaLabel: "Save companion .meta.json metadata file",
  },
  "zh-CN": {
    authTitle: "API 密钥与连接测试",
    authDesc:
      "在上方加密的「Poly Pizza API 密钥」设置项中填写密钥（或使用下方 CLI 命令）。密钥仅通过 x-auth-token 发送至 api.poly.pizza 与 static.poly.pizza，同时支持 Poly Pizza 和 PSX Pizza。",
    statusIdle: "未测试",
    statusTesting: "测试中…",
    statusOk: "已连接",
    statusNeedKey: "需配置密钥",
    btnTest: "测试密钥",
    btnCopy: "复制命令",
    copied: "已复制",
    apiLink: "获取 API 密钥 ↗",
    prefsTitle: "默认浏览与下载偏好",
    saved: "已保存",
    siteLabel: "默认模型库",
    dirLabel: "默认下载目录",
    dirPlaceholder: "assets/models/polypizza",
    licenseLabel: "默认协议筛选",
    licenses: { all: "全部协议", cc0: "仅 CC0 1.0", "cc-by": "仅 CC-BY" },
    thumbLabel: "下载模型时附带预览缩略图",
    metaLabel: "同时保存 .meta.json 元数据文件",
  },
};

const t = TEXT[document.documentElement.lang] ?? TEXT.en;

const el = {
  authTitle: document.getElementById("auth-title"),
  authDesc: document.getElementById("auth-desc"),
  connStatus: document.getElementById("conn-status"),
  btnTest: document.getElementById("btn-test"),
  btnCopy: document.getElementById("btn-copy-cmd"),
  apiLink: document.getElementById("api-link"),
  prefsTitle: document.getElementById("prefs-title"),
  savedPill: document.getElementById("saved-pill"),
  siteLabel: document.getElementById("site-label"),
  defaultSite: document.getElementById("default-site"),
  defaultDir: document.getElementById("default-dir"),
  defaultLicense: document.getElementById("default-license"),
  defaultThumb: document.getElementById("default-thumb"),
  defaultMeta: document.getElementById("default-meta"),
};

el.authTitle.textContent = t.authTitle;
el.authDesc.textContent = t.authDesc;
el.connStatus.textContent = t.statusIdle;
el.btnTest.textContent = t.btnTest;
el.btnCopy.textContent = t.btnCopy;
el.apiLink.textContent = t.apiLink;
el.prefsTitle.textContent = t.prefsTitle;
el.savedPill.textContent = t.saved;
el.siteLabel.textContent = t.siteLabel;
el.defaultDir.setAttribute("label", t.dirLabel);
el.defaultDir.setAttribute("placeholder", t.dirPlaceholder);
el.defaultLicense.setAttribute("label", t.licenseLabel);
el.defaultLicense.replaceChildren(
  ...Object.entries(t.licenses).map(([value, label]) => new Option(label, value, value === "all", value === "all")),
);
el.defaultThumb.setAttribute("label", t.thumbLabel);
el.defaultMeta.setAttribute("label", t.metaLabel);

let saveTimer;
function flashSaved() {
  el.savedPill.hidden = false;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    el.savedPill.hidden = true;
  }, 1600);
}

async function savePref(key, value) {
  try {
    await omg.store.set(key, value);
    flashSaved();
  } catch {}
}

async function runConnectionTest() {
  el.btnTest.busy = true;
  el.connStatus.setAttribute("tone", "busy");
  el.connStatus.textContent = t.statusTesting;
  try {
    const res = await omg.call("polypizza_status", { test: true });
    if (res.data?.ok) {
      el.connStatus.setAttribute("tone", "good");
      el.connStatus.textContent = t.statusOk;
    } else {
      el.connStatus.setAttribute("tone", "warning");
      el.connStatus.textContent = t.statusNeedKey;
    }
  } catch {
    el.connStatus.setAttribute("tone", "warning");
    el.connStatus.textContent = t.statusNeedKey;
  } finally {
    el.btnTest.busy = false;
  }
}

el.btnTest.addEventListener("click", () => void runConnectionTest());
el.btnCopy.addEventListener("click", async () => {
  try {
    await omg.copy("omg plugin config polypizza apiKey <YOUR_API_KEY>");
    el.btnCopy.textContent = t.copied;
    setTimeout(() => {
      el.btnCopy.textContent = t.btnCopy;
    }, 1500);
  } catch {}
});

el.defaultSite.addEventListener("change", () => void savePref("defaultSite", el.defaultSite.value === "psx" ? "psx" : "poly"));
el.defaultDir.addEventListener("change", () => {
  const clean = el.defaultDir.value.trim() || "assets/models/polypizza";
  el.defaultDir.value = clean;
  void savePref("defaultDirectory", clean);
});
el.defaultLicense.addEventListener("change", () => void savePref("defaultLicense", el.defaultLicense.value || "all"));
el.defaultThumb.addEventListener("change", () => void savePref("defaultDownloadThumbnail", Boolean(el.defaultThumb.checked)));
el.defaultMeta.addEventListener("change", () => void savePref("defaultSaveMetadata", Boolean(el.defaultMeta.checked)));

// Hydrate stored preferences.
try {
  const [site, dir, license, thumb, meta] = await Promise.all([
    omg.store.get("defaultSite"),
    omg.store.get("defaultDirectory"),
    omg.store.get("defaultLicense"),
    omg.store.get("defaultDownloadThumbnail"),
    omg.store.get("defaultSaveMetadata"),
  ]);
  await Promise.resolve();
  if (site === "psx" || site === "poly") el.defaultSite.value = site;
  if (typeof dir === "string" && dir.trim()) el.defaultDir.value = dir;
  if (license === "all" || license === "cc0" || license === "cc-by") el.defaultLicense.value = license;
  el.defaultThumb.checked = thumb === true;
  el.defaultMeta.checked = meta === true;
} catch {}

void runConnectionTest();
