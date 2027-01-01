// Views & Navigation
const homeView = document.getElementById("homeView");
const pickerView = document.getElementById("pickerView");
const historyView = document.getElementById("historyView");
const settingsView = document.getElementById("settingsView");

const historyBtn = document.getElementById("historyBtn");
const settingsBtn = document.getElementById("settingsBtn");
const backToTabBtn = document.getElementById("backToTabBtn");
const subsBtn = document.getElementById("subsBtn");
const pickerBackBtn = document.getElementById("pickerBackBtn");
const historyBackBtn = document.getElementById("historyBackBtn");
const settingsBackBtn = document.getElementById("settingsBackBtn");

// Home Controls
const heroStatus = document.getElementById("heroStatus");
const statusDot = document.getElementById("statusDot");
const heroStatusText = document.getElementById("heroStatusText");
const playTopBtn = document.getElementById("playTopBtn");
const playTopLabel = document.getElementById("playTopLabel");
const playPageBtn = document.getElementById("playPageBtn");
const footerPageRow = document.getElementById("footerPageRow");
const playPageFooterBtn = document.getElementById("playPageFooterBtn");

const pMpvKt = document.getElementById("pMpvKt");
const pMpvEx = document.getElementById("pMpvEx");
const pMpv = document.getElementById("pMpv");
const pMx = document.getElementById("pMx");
const pAny = document.getElementById("pAny");

const subEntrySummary = document.getElementById("subEntrySummary");
const lockedPill = document.getElementById("lockedPill");
const lockedText = document.getElementById("lockedText");
const lockedClear = document.getElementById("lockedClear");

const streamCountLbl = document.getElementById("streamCountLbl");
const sortGroup = document.getElementById("sortGroup");
const sortBestBtn = document.getElementById("sortBestBtn");
const sortNewBtn = document.getElementById("sortNewBtn");
const clearStreamsBtn = document.getElementById("clearStreamsBtn");
const streamList = document.getElementById("streamList");
const statusLbl = document.getElementById("statusLbl");
const intentLink = document.getElementById("intentLink");

// Picker Controls (Two-Section: Site | External)
const tabSiteSubs = document.getElementById("tabSiteSubs");
const tabExternalSubs = document.getElementById("tabExternalSubs");
const siteTabPanel = document.getElementById("siteTabPanel");
const externalTabPanel = document.getElementById("externalTabPanel");
const siteControlsBar = document.getElementById("siteControlsBar");
const siteLangFilter = document.getElementById("siteLangFilter");
const siteSubFilter = document.getElementById("siteSubFilter");
const siteListLabel = document.getElementById("siteListLabel");
const rescanSubsBtn = document.getElementById("rescanSubsBtn");
const siteSubList = document.getElementById("siteSubList");

const pickerTitleInput = document.getElementById("pickerTitleInput");
const pickerSeasonInput = document.getElementById("pickerSeasonInput");
const pickerEpisodeInput = document.getElementById("pickerEpisodeInput");
const pickerSearchBtn = document.getElementById("pickerSearchBtn");
const pickerStatus = document.getElementById("pickerStatus");
const matchList = document.getElementById("matchList");
const keywordSubBtn = document.getElementById("keywordSubBtn");
const subSection = document.getElementById("subSection");
const subSectionLabel = document.getElementById("subSectionLabel");
const allLangSwitch = document.getElementById("allLangSwitch");
const subFilterInput = document.getElementById("subFilterInput");
const subPickList = document.getElementById("subPickList");

// History & Settings Controls
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const subLangSel = document.getElementById("subLangSel");
const subdlKeyInput = document.getElementById("subdlKeyInput");
const wyzieKeyInput = document.getElementById("wyzieKeyInput");
const modeBridgeBtn = document.getElementById("modeBridgeBtn");
const modeDirectBtn = document.getElementById("modeDirectBtn");
const autoPauseSwitch = document.getElementById("autoPauseSwitch");

const BRIDGE_PACKAGE = "com.webtoexternalplay.bridge";
const BRIDGE_HOST = "bridge.webtoexternalplay.app";

const PLAYER_PACKAGES = {
  mpvkt: "live.mehiz.mpvkt",
  mpvex: "app.marlboroadvance.mpvex",
  mpv: "is.xyz.mpv",
  mx: "com.mxtech.videoplayer.ad",
  any: ""
};

const PLAYER_LABELS = {
  mpvkt: "mpvKt",
  mpvex: "mpvEx",
  mpv: "mpv",
  mx: "MX Player",
  any: "Player"
};

const LANG_DEFS = [
  ["eng", "en", "English", ["en", "eng", "english", "en-us", "en-gb"]],
  ["ben", "bn", "Bengali", ["bn", "ben", "bengali", "bangla"]],
  ["ara", "ar", "Arabic", ["ar", "ara", "arabic"]],
  ["spa", "es", "Spanish", ["es", "spa", "spanish", "espanol", "español", "es-419", "latino"]],
  ["fre", "fr", "French", ["fr", "fre", "fra", "french", "francais", "français"]],
  ["ger", "de", "German", ["de", "ger", "deu", "german", "deutsch"]],
  ["por", "pt", "Portuguese", ["pt", "por", "pob", "pb", "portuguese", "portugues", "pt-br", "brazilian"]],
  ["rus", "ru", "Russian", ["ru", "rus", "russian"]],
  ["jpn", "ja", "Japanese", ["ja", "jp", "jpn", "japanese"]],
  ["ita", "it", "Italian", ["it", "ita", "italian"]],
  ["hin", "hi", "Hindi", ["hi", "hin", "hindi"]],
  ["tur", "tr", "Turkish", ["tr", "tur", "turkish", "turkce"]],
  ["pol", "pl", "Polish", ["pl", "pol", "polish"]],
  ["alb", "sq", "Albanian", ["sq", "alb", "sqi", "albanian"]],
  ["kor", "ko", "Korean", ["ko", "kr", "kor", "korean"]],
  ["ind", "id", "Indonesian", ["id", "ind", "indonesian"]],
  ["vie", "vi", "Vietnamese", ["vi", "vie", "vietnamese"]],
  ["tha", "th", "Thai", ["th", "tha", "thai"]],
  ["chi", "zh", "Chinese", ["zh", "chi", "zho", "chinese", "zh-cn", "zh-tw"]],
  ["dut", "nl", "Dutch", ["nl", "dut", "nld", "dutch"]],
  ["swe", "sv", "Swedish", ["sv", "swe", "swedish"]],
  ["nor", "no", "Norwegian", ["no", "nb", "nn", "nor", "nob", "norwegian"]],
  ["dan", "da", "Danish", ["da", "dan", "danish"]],
  ["fin", "fi", "Finnish", ["fi", "fin", "finnish"]],
  ["cze", "cs", "Czech", ["cs", "cz", "cze", "ces", "czech"]],
  ["gre", "el", "Greek", ["el", "gr", "gre", "ell", "greek"]],
  ["rum", "ro", "Romanian", ["ro", "rum", "ron", "romanian"]],
  ["hun", "hu", "Hungarian", ["hu", "hun", "hungarian"]],
  ["heb", "he", "Hebrew", ["he", "iw", "heb", "hebrew"]],
  ["per", "fa", "Persian", ["fa", "per", "fas", "persian", "farsi"]],
  ["ukr", "uk", "Ukrainian", ["uk", "ukr", "ukrainian"]],
  ["may", "ms", "Malay", ["ms", "may", "msa", "malay"]],
  ["tgl", "tl", "Tagalog", ["tl", "fil", "tgl", "tagalog", "filipino"]],
  ["urd", "ur", "Urdu", ["ur", "urd", "urdu"]],
  ["tam", "ta", "Tamil", ["ta", "tam", "tamil"]],
  ["tel", "te", "Telugu", ["te", "tel", "telugu"]],
  ["mal", "ml", "Malayalam", ["ml", "mal", "malayalam"]],
  ["bul", "bg", "Bulgarian", ["bg", "bul", "bulgarian"]],
  ["hrv", "hr", "Croatian", ["hr", "hrv", "croatian"]],
  ["srp", "sr", "Serbian", ["sr", "srp", "scc", "serbian"]],
  ["slo", "sk", "Slovak", ["sk", "slo", "slk", "slovak"]],
  ["slv", "sl", "Slovenian", ["sl", "slv", "slovenian"]],
  ["est", "et", "Estonian", ["et", "est", "estonian"]],
  ["lav", "lv", "Latvian", ["lv", "lav", "latvian"]],
  ["lit", "lt", "Lithuanian", ["lt", "lit", "lithuanian"]],
  ["amh", "am", "Amharic", ["am", "amh", "amharic"]],
  ["cat", "ca", "Catalan", ["ca", "cat", "catalan"]],
  ["ice", "is", "Icelandic", ["is", "ice", "isl", "icelandic"]],
  ["bos", "bs", "Bosnian", ["bs", "bos", "bosnian"]],
  ["mac", "mk", "Macedonian", ["mk", "mac", "mkd", "macedonian"]]
];

const LANG_LOOKUP = new Map();
const LANG2_MAP = {};
for (const [code3, code2, name, aliases] of LANG_DEFS) {
  const info = { lang: code3, lang2: code2, langName: name };
  LANG2_MAP[code3] = code2;
  LANG_LOOKUP.set(code3, info);
  LANG_LOOKUP.set(code2, info);
  LANG_LOOKUP.set(name.toLowerCase(), info);
  for (const a of aliases) LANG_LOOKUP.set(a.toLowerCase(), info);
}

function normalizeLang(raw) {
  if (!raw || typeof raw !== "string") return { lang: "und", lang2: "", langName: "Unknown" };
  let cleaned = raw.trim().toLowerCase().replace(/\s*\((sdh|cc|hi|forced|auto)\)\s*/gi, " ").trim();
  if (LANG_LOOKUP.has(cleaned)) return LANG_LOOKUP.get(cleaned);
  const base = cleaned.split(/[-_\s(/]/)[0];
  if (base && LANG_LOOKUP.has(base)) return LANG_LOOKUP.get(base);
  for (const [, , name, aliases] of LANG_DEFS) {
    const low = name.toLowerCase();
    if (cleaned.includes(low)) return LANG_LOOKUP.get(low);
    for (const a of aliases) {
      if (a.length >= 4 && cleaned.includes(a)) return LANG_LOOKUP.get(a);
    }
  }
  return { lang: "und", lang2: "", langName: raw.trim().slice(0, 20) || "Unknown" };
}

let currentView = "home";
let pickerTab = "site";
let selectedPlayer = "mpvkt";
let launchMode = "bridge"; // "bridge" | "direct"
let sortMode = "best";
let autoPauseEnabled = true;
let allLangsEnabled = false;
let showHiddenClips = false;
let activeTab = null;
let tabState = { streams: [], subs: [] };
let domStreams = [];
let lockedSub = null; // { url, name, lang, source, referer, label }
let activeMatch = null;
let isKeywordMode = false;
let cachedMatchSubs = [];
let siteLangUserChosen = false;
let lastSearchedQuery = "";
let searchSeq = 0;
let subSeq = 0;
let statusTimer = null;
let hadLaunchedExternal = false;
let launchSeq = 0;
const probedCache = new Map();

const SVG_NS = "http://www.w3.org/2000/svg";

function makeSvg(paths, opts = {}) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  if (opts.fill) {
    svg.setAttribute("fill", opts.fill);
  } else {
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", opts.strokeWidth || "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
  }
  if (opts.className) svg.setAttribute("class", opts.className);
  for (const def of paths) {
    const el = document.createElementNS(SVG_NS, def.tag);
    for (const [k, v] of Object.entries(def.attrs)) {
      el.setAttribute(k, v);
    }
    svg.appendChild(el);
  }
  return svg;
}

const ICONS = {
  play: () => makeSvg([{ tag: "path", attrs: { d: "M8 5.5v13l11-6.5-11-6.5z" } }], { fill: "currentColor" }),
  check: (cls) => makeSvg([{ tag: "polyline", attrs: { points: "20 6 9 17 4 12" } }], { className: cls, strokeWidth: "2.2" }),
  chevron: () => makeSvg([{ tag: "polyline", attrs: { points: "9 6 15 12 9 18" } }], { className: "row-chevron", strokeWidth: "2.1" }),
  download: () => makeSvg([
    { tag: "path", attrs: { d: "M12 3v12" } },
    { tag: "polyline", attrs: { points: "7 10 12 15 17 10" } },
    { tag: "path", attrs: { d: "M5 20h14" } }
  ], { className: "row-download", strokeWidth: "2" }),
  warn: () => makeSvg([
    { tag: "path", attrs: { d: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" } },
    { tag: "line", attrs: { x1: "12", y1: "9", x2: "12", y2: "13" } },
    { tag: "line", attrs: { x1: "12", y1: "17", x2: "12.01", y2: "17" } }
  ], { strokeWidth: "2" })
};

function setSwitch(el, checked) {
  el.setAttribute("aria-checked", String(Boolean(checked)));
}

function showStatus(msg) {
  if (!msg) {
    statusLbl.hidden = true;
    statusLbl.textContent = "";
    return;
  }
  statusLbl.textContent = msg;
  statusLbl.hidden = false;
  if (statusTimer) clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    statusLbl.hidden = true;
  }, 5000);
}

function showView(name) {
  currentView = name;
  homeView.hidden = name !== "home";
  pickerView.hidden = name !== "picker";
  historyView.hidden = name !== "history";
  settingsView.hidden = name !== "settings";
  window.scrollTo(0, 0);
}

function makeEmptyCell(title, desc, actionOpts) {
  const wrap = document.createElement("div");
  wrap.className = "empty-cell";
  if (title) {
    const t = document.createElement("div");
    t.className = "empty-title";
    t.textContent = title;
    wrap.appendChild(t);
  }
  if (desc) {
    const d = document.createElement("div");
    d.className = "empty-desc";
    d.textContent = desc;
    wrap.appendChild(d);
  }
  if (actionOpts && actionOpts.label && actionOpts.onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn--tinted btn--compact empty-action";
    btn.textContent = actionOpts.label;
    btn.addEventListener("click", actionOpts.onClick);
    wrap.appendChild(btn);
  }
  return wrap;
}

function encodeBase64Url(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function buildDirectIntentUri(streamUrl, opts = {}) {
  let scheme = "https";
  let noScheme = streamUrl || "";
  const m = noScheme.match(/^(https?):\/\/(.*)$/i);
  if (m) {
    scheme = m[1].toLowerCase();
    noScheme = m[2];
  }

  const pkg = opts.packageName || "";
  const title = (opts.title || "").trim();

  const parts = [
    `scheme=${scheme}`,
    "action=android.intent.action.VIEW",
    "type=video/*"
  ];
  if (pkg) parts.push(`package=${pkg}`);
  if (title) parts.push(`S.title=${encodeURIComponent(title)}`);
  parts.push(`S.wtep_t=${Date.now()}_${++launchSeq}`);

  return `intent://${noScheme}#Intent;${parts.join(";")};end`;
}

function pickBestSiteSub() {
  const subs = getNormalizedSiteSubs();
  if (subs.length === 0) return null;
  const sVal = parseInt(pickerSeasonInput.value, 10) || 0;
  const eVal = parseInt(pickerEpisodeInput.value, 10) || 0;
  const ranked = [...subs].sort((a, b) =>
    scoreSiteSub(b, subLangSel.value, sVal, eVal) - scoreSiteSub(a, subLangSel.value, sVal, eVal) ||
    (b.ts || 0) - (a.ts || 0)
  );
  return ranked[0] || null;
}

function buildLaunchHref(stream, opts = {}) {
  if (!stream || !stream.url) return "#";
  const isPage = Boolean(opts.isPage);
  const referer = isPage ? "" : (stream.referer || (activeTab && activeTab.url ? activeTab.url : ""));
  let origin = isPage ? "" : (stream.origin || "");
  if (!isPage && !origin && referer) {
    try { origin = new URL(referer).origin; } catch {}
  }
  const titleVal = (opts.title !== undefined ? opts.title : pickerTitleInput.value).trim();

  if (launchMode === "direct") {
    return buildDirectIntentUri(stream.url, {
      packageName: PLAYER_PACKAGES[selectedPlayer] || "",
      playerKey: selectedPlayer,
      title: titleVal
    });
  }

  // Bridge APK mode: full video URL + subtitles + Referer/Origin headers via mpvplay://
  const sub = opts.subOverride || (!isPage ? (lockedSub || pickBestSiteSub()) : null);
  const payload = {
    url: stream.url,
    mode: isPage ? "page" : "stream",
    player: selectedPlayer,
    title: titleVal,
    referer,
    origin,
    ua: navigator.userAgent || ""
  };
  if (sub && sub.url) {
    payload.subUrl = sub.url;
    if (sub.name) payload.subName = sub.name;
    if (sub.lang && sub.lang !== "und") payload.subLang = sub.lang;
    if (sub.source) payload.subSource = sub.source;
    if (sub.referer) payload.subReferer = sub.referer;
  }

  const d = encodeBase64Url(payload);
  const nonce = `${Date.now()}_${++launchSeq}`;
  return `intent://${BRIDGE_HOST}/open?t=${nonce}&d=${d}#Intent;scheme=https;action=android.intent.action.VIEW;type=video/*;package=${BRIDGE_PACKAGE};end`;
}

function onSyncLaunchTap(stream, opts = {}) {
  if (!stream || !stream.url) return;
  hadLaunchedExternal = true;
  const isPage = Boolean(opts.isPage);
  const referer = isPage ? "" : (stream.referer || (activeTab && activeTab.url ? activeTab.url : ""));
  let origin = isPage ? "" : (stream.origin || "");
  if (!isPage && !origin && referer) {
    try { origin = new URL(referer).origin; } catch {}
  }
  const titleVal = (opts.title !== undefined ? opts.title : pickerTitleInput.value).trim();
  // Fire pause + history in background WITHOUT awaiting or blocking native synchronous <a href="intent://...">
  pauseBrowserTabMedia();
  saveHistoryEntry({
    url: stream.url,
    mode: isPage ? "page" : "stream",
    referer,
    origin,
    title: titleVal || stream.url
  });
  showStatus(`Opening in ${PLAYER_LABELS[selectedPlayer]}…`);
}

function setLaunchModeUI(mode) {
  launchMode = mode === "direct" ? "direct" : "bridge";
  modeBridgeBtn.setAttribute("aria-pressed", String(launchMode === "bridge"));
  modeDirectBtn.setAttribute("aria-pressed", String(launchMode === "direct"));
  renderStreams();
  if (currentView === "picker") {
    if (pickerTab === "site") renderSiteSubsTab();
    else renderSubPickList();
  }
}

function setLockedSub(info, persist = true, skipRender = false) {
  lockedSub = info;
  if (lockedSub && lockedSub.label) {
    lockedText.textContent = lockedSub.label;
    lockedText.title = lockedSub.label;
    lockedPill.hidden = false;
  } else {
    lockedText.textContent = "";
    lockedText.title = "";
    lockedPill.hidden = true;
  }
  if (persist && activeTab && activeTab.id) {
    const lockKey = `tab_${activeTab.id}_locked`;
    if (lockedSub && lockedSub.label) {
      chrome.storage.session.set({ [lockKey]: lockedSub }).catch(() => {});
    } else {
      chrome.storage.session.remove(lockKey).catch(() => {});
    }
  }
  if (!skipRender) {
    renderStreams();
  }
}

function getWantedLangs() {
  const val = subLangSel.value;
  return val === "dual" ? ["ben", "eng"] : [val];
}

function parseUrlSeasonEpisode(rawUrl) {
  if (!rawUrl) return { season: "", episode: "" };
  try {
    const u = new URL(rawUrl);
    const qsS = u.searchParams.get("season") || u.searchParams.get("s");
    const qsE = u.searchParams.get("episode") || u.searchParams.get("ep") || u.searchParams.get("e");
    if (qsS && /^\d{1,2}$/.test(qsS) && qsE && /^\d{1,4}$/.test(qsE)) {
      return { season: String(parseInt(qsS, 10)), episode: String(parseInt(qsE, 10)) };
    }
    const p = u.pathname;
    const watchM = p.match(/\/(?:watch|tv|series|show|embed)\/([a-z0-9_-]+)\/(\d{1,2})\/(\d{1,4})(?:\/|$)/i);
    if (watchM) {
      const idSeg = watchM[1];
      const sNum = parseInt(watchM[2], 10);
      const eNum = parseInt(watchM[3], 10);
      const looksYear = /^(19|20)\d{2}$/.test(idSeg);
      if (!looksYear && sNum > 0 && sNum <= 50 && eNum > 0 && eNum <= 2500) {
        return { season: String(sNum), episode: String(eNum) };
      }
    }
    const seSlug = p.match(/(?:season[-_/]?(\d{1,2})[-_/]+(?:episode|ep)[-_/]?(\d{1,4})|[\/_-]s(\d{1,2})[\/_-]?e(\d{1,4})(?:[^0-9]|$))/i);
    if (seSlug) {
      const s = parseInt(seSlug[1] || seSlug[3], 10);
      const e = parseInt(seSlug[2] || seSlug[4], 10);
      if (s > 0 && e > 0) return { season: String(s), episode: String(e) };
    }
  } catch {}
  return { season: "", episode: "" };
}

function parseTabTitle(raw, tabUrl) {
  let t = (raw || "").trim();
  let season = "";
  let episode = "";

  t = t.replace(/^\(\d+\)\s*/, "");

  const seMatch = t.match(/\bS(\d{1,2})\s*[:.\-_x]?\s*E(\d{1,4})\b/i);
  const fullSeMatch = t.match(/\bSeason\s+(\d{1,2})\s*(?:Episode|Ep\.?)\s*(\d{1,4})\b/i);
  const epOnlyMatch = t.match(/\b(?:Episode|Ep\.?)\s*(\d{1,4})\b/i);
  if (seMatch) {
    season = String(parseInt(seMatch[1], 10));
    episode = String(parseInt(seMatch[2], 10));
    t = t.replace(/[\(\[\s\-\u2013\u2014:|]*\bS\d{1,2}\s*[:.\-_x]?\s*E\d{1,4}\b.*$/i, "");
  } else if (fullSeMatch) {
    season = String(parseInt(fullSeMatch[1], 10));
    episode = String(parseInt(fullSeMatch[2], 10));
    t = t.replace(/[\(\[\s\-\u2013\u2014:|]*\bSeason\s+\d{1,2}\s*(?:Episode|Ep\.?)\s*\d{1,4}\b.*$/i, "");
  } else if (epOnlyMatch) {
    episode = String(parseInt(epOnlyMatch[1], 10));
    t = t.replace(/[\(\[\s\-\u2013\u2014:|]*\b(?:Episode|Ep\.?)\s*\d{1,4}\b.*$/i, "");
  }

  t = t.replace(/\s+[\|\-\u2013\u2014]\s+[^\|\-\u2013\u2014]{2,40}$/, "");

  t = t.replace(/^\s*watch\s+/i, "");
  t = t.replace(/\b(full\s+movie|online\s+free|watch\s+online|free\s+streaming|subtitles?|eng\s+sub|english|indonesian|multi\s*sub|subbed|dubbed|online|free|hd|fhd|uhd|4k|1080p|720p|480p)\b/gi, "");
  t = t.replace(/\(\s*\)|\[\s*\]/g, " ");
  t = t.replace(/\s{2,}/g, " ").replace(/[\s\(\[\{\|\-\u2013\u2014:,]+$/, "").trim();
  const openP = (t.match(/\(/g) || []).length;
  const closeP = (t.match(/\)/g) || []).length;
  if (openP > closeP) {
    t = t.replace(/\([^)]*$/, "").trim();
  }

  if (!season && !episode && tabUrl) {
    const fromUrl = parseUrlSeasonEpisode(tabUrl);
    if (fromUrl.season) season = fromUrl.season;
    if (fromUrl.episode) episode = fromUrl.episode;
  }
  return { title: t, season, episode };
}

function detectEpisodeMismatch(name, wantS, wantE) {
  if (!name || !wantS || !wantE || wantS <= 0 || wantE <= 0) return null;
  let m = name.match(/\bS(\d{1,2})\s*E(\d{1,4})\b/i);
  if (!m) m = name.match(/(?:^|[^\d])(\d{1,2})x(\d{1,4})(?:[^\d]|$)/i);
  if (!m) m = name.match(/\bSeason\s*(\d{1,2})\s*(?:Episode|Ep\.?)\s*(\d{1,4})\b/i);
  if (!m) return null;
  const fs = parseInt(m[1], 10);
  const fe = parseInt(m[2], 10);
  if (fs !== wantS || fe !== wantE) {
    return `S${String(fs).padStart(2, "0")}E${String(fe).padStart(2, "0")}?`;
  }
  return null;
}

function extractQualityTag(text) {
  if (!text) return "";
  const parts = [];
  if (/blu-?ray|bdrip|brrip/i.test(text)) parts.push("BluRay");
  else if (/web-?dl/i.test(text)) parts.push("WEB-DL");
  else if (/webrip|\bweb\b/i.test(text)) parts.push("WEB");
  else if (/hdtv/i.test(text)) parts.push("HDTV");
  else if (/hdrip/i.test(text)) parts.push("HDRip");
  const resM = text.match(/\b(2160p|4k|1080p|720p|480p)\b/i);
  if (resM) parts.push(resM[1].toLowerCase() === "4k" ? "4K" : resM[1].toLowerCase());
  return parts.join(" · ");
}

function cleanSubDisplayName(raw) {
  if (!raw || typeof raw !== "string") return "";
  let s = raw.trim();
  try { s = decodeURIComponent(s); } catch {}
  s = s.replace(/\.(srt|vtt|ass|ssa|sub|gz|zip)$/i, "");
  s = s.replace(/^\d{5,10}[_-](?=[A-Za-z])/, "");
  return s.replace(/\s{2,}/g, " ").trim();
}

function normalizeSiteSubForUI(raw) {
  if (!raw || !raw.url) return null;
  const langInfo = raw.lang && raw.lang !== "und"
    ? normalizeLang(raw.lang)
    : normalizeLang(raw.langName || "");
  const name = raw.name || cleanSubDisplayName(raw.label || "") || shortHost(raw.url);
  return {
    url: raw.url,
    name,
    lang: langInfo.lang,
    lang2: langInfo.lang2,
    langName: raw.langName && raw.langName !== "Unknown" ? raw.langName : langInfo.langName,
    source: "Site",
    format: (raw.format || (/\.vtt(\?|$)/i.test(raw.url) ? "vtt" : (/\.ass(\?|$)/i.test(raw.url) ? "ass" : "srt"))).toLowerCase(),
    qualityTag: raw.qualityTag || extractQualityTag(name),
    hi: Boolean(raw.hi),
    active: Boolean(raw.active),
    referer: raw.referer || "",
    ts: raw.ts || 0
  };
}

function getNormalizedSiteSubs() {
  return (tabState.subs || []).map(normalizeSiteSubForUI).filter(Boolean);
}

function scoreSiteSub(s, wantLang, wantS, wantE) {
  let sc = 0;
  const want = (wantLang || "dual").toLowerCase();
  if (want === "dual") {
    if (s.lang === "ben") sc += 50;
    else if (s.lang === "eng") sc += 44;
  } else if (s.lang === want) {
    sc += 50;
  } else if (s.lang === "eng") {
    sc += 15;
  }
  if (s.active) sc += 16;
  if (s.format === "srt") sc += 6;
  else if (s.format === "vtt") sc += 4;
  if (s.hi) sc -= 2;
  if (detectEpisodeMismatch(s.name, wantS, wantE)) sc -= 80;
  return sc;
}

function setPlayerUI(key) {
  selectedPlayer = Object.prototype.hasOwnProperty.call(PLAYER_PACKAGES, key) ? key : "mpvkt";
  pMpvKt.setAttribute("aria-pressed", String(selectedPlayer === "mpvkt"));
  pMpvEx.setAttribute("aria-pressed", String(selectedPlayer === "mpvex"));
  pMpv.setAttribute("aria-pressed", String(selectedPlayer === "mpv"));
  pMx.setAttribute("aria-pressed", String(selectedPlayer === "mx"));
  pAny.setAttribute("aria-pressed", String(selectedPlayer === "any"));
  renderStreams();
}

function setSortUI(mode) {
  sortMode = mode === "newest" ? "newest" : "best";
  sortBestBtn.setAttribute("aria-pressed", String(sortMode === "best"));
  sortNewBtn.setAttribute("aria-pressed", String(sortMode === "newest"));
}

function formatSize(bytes) {
  if (!bytes || bytes <= 0) return "";
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${Math.round(bytes / (1024 * 1024))} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function formatAge(ts) {
  if (!ts) return "";
  const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (sec < 5) return "just now";
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h`;
}

function shortHost(url) {
  try {
    const u = new URL(url);
    const p = u.pathname.length > 26 ? u.pathname.slice(0, 26) + "…" : u.pathname;
    return u.hostname + (p === "/" ? "" : p);
  } catch {
    return (url || "").slice(0, 40);
  }
}

async function pauseBrowserTabMedia() {
  if (!autoPauseEnabled || !activeTab || !chrome.scripting) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: activeTab.id, allFrames: true },
      func: () => {
        document.querySelectorAll("video, audio").forEach((el) => {
          try { el.pause(); } catch {}
        });
      }
    });
  } catch {}
}

async function saveHistoryEntry(entry) {
  if (!entry || !entry.url) return;
  try {
    const data = await chrome.storage.local.get({ watchHistory: [] });
    const list = Array.isArray(data.watchHistory) ? data.watchHistory : [];
    const filtered = list.filter((i) => i && i.url !== entry.url);
    filtered.unshift({
      url: entry.url,
      mode: entry.mode || "stream",
      referer: entry.referer || "",
      origin: entry.origin || "",
      title: entry.title || entry.url,
      ts: Date.now()
    });
    await chrome.storage.local.set({ watchHistory: filtered.slice(0, 10) });
  } catch {}
}

function setAnchorDisabled(el, disabled) {
  el.classList.toggle("btn--disabled", Boolean(disabled));
  el.setAttribute("aria-disabled", String(Boolean(disabled)));
  if (disabled) el.setAttribute("href", "#");
}

function parseHeightNum(q) {
  const m = String(q || "").match(/(\d{3,4})/);
  return m ? parseInt(m[1], 10) : 0;
}

function analyzeStream(s) {
  const probed = probedCache.get(s.url);
  const rawKind = s.kind || (/master\.m3u8/i.test(s.url) ? "MASTER" : (/\.m3u8/i.test(s.url) ? "HLS" : "VIDEO"));
  const isDirectVideo = rawKind === "MP4" || rawKind === "MKV" || rawKind === "WEBM" || rawKind === "VIDEO";

  if (probed && probed.state === "encrypted") {
    return {
      effectiveScore: -300, tier: "low", displayKind: rawKind, pillText: "Encrypted",
      isEncrypted: true, hasVideoAndAudio: false, isAudioOnly: false, isRealMaster: false,
      maxHeight: 0, heights: [], hasSubs: false
    };
  }

  const isAudioOnly = Boolean(s.isAudio || (probed && probed.state === "done" && probed.isAudioOnly));
  if (isAudioOnly) {
    return {
      effectiveScore: -200, tier: "muted", displayKind: "AUDIO", pillText: "Audio Only",
      isEncrypted: false, hasVideoAndAudio: false, isAudioOnly: true, isRealMaster: false,
      maxHeight: 0, heights: [], hasSubs: false
    };
  }

  if (s.isJunk) {
    return {
      effectiveScore: -180, tier: "muted", displayKind: rawKind, pillText: "Short Clip",
      isEncrypted: false, hasVideoAndAudio: false, isAudioOnly: false, isRealMaster: false,
      maxHeight: 0, heights: [], hasSubs: false
    };
  }

  const heights = probed && probed.state === "done" ? probed.heights : [];
  const hasSubs = Boolean(probed && probed.state === "done" && probed.hasSubs);
  const isRealMaster = Boolean(probed && probed.state === "done" && probed.isRealMaster);
  const isMediaPlaylist = Boolean(probed && probed.state === "done" && probed.isMediaPlaylist);
  const maxHeight = heights.length > 0 ? heights[0] : parseHeightNum(s.quality);
  const displayKind = isRealMaster ? "MASTER" : (isMediaPlaylist ? "HLS" : rawKind);

  const hasVideoAndAudio = Boolean(
    isRealMaster ||
    (probed && probed.state === "done" && probed.hasAudio) ||
    isDirectVideo ||
    rawKind === "DASH"
  );

  let score = 0;
  if (isRealMaster) {
    score += 260;
    if (heights.length >= 2) score += 20;
  } else if (isDirectVideo) {
    score += 180;
    if (rawKind === "MKV") score += 15;
    if (s.sizeBytes >= 50 * 1024 * 1024) score += 55;
    else if (s.sizeBytes >= 10 * 1024 * 1024) score += 30;
  } else if (rawKind === "DASH") {
    score += 170;
  } else if (displayKind === "MASTER") {
    score += 130;
  } else {
    score += 85;
  }

  if (hasVideoAndAudio) score += 30;
  if (hasSubs) score += 10;

  if (maxHeight >= 2160) score += 55;
  else if (maxHeight >= 1440) score += 45;
  else if (maxHeight >= 1080) score += 35;
  else if (maxHeight >= 720) score += 22;
  else if (maxHeight >= 480) score += 8;
  else if (maxHeight >= 360) score -= 5;
  else if (maxHeight > 0 && maxHeight <= 240) score -= 35;

  let tier = "good";
  if (maxHeight > 0 && maxHeight <= 240) tier = "low";
  else if (isRealMaster && (maxHeight >= 720 || heights.length >= 2 || maxHeight === 0)) tier = "best";
  else if (hasVideoAndAudio && (maxHeight >= 1080 || (isDirectVideo && s.sizeBytes >= 50 * 1024 * 1024))) tier = "best";
  else if (maxHeight >= 720 || displayKind === "MASTER" || rawKind === "DASH" || (isDirectVideo && s.sizeBytes >= 10 * 1024 * 1024)) tier = "good";
  else if ((maxHeight > 0 && maxHeight <= 480) || isMediaPlaylist || displayKind === "HLS") tier = "mid";

  let pillText = displayKind;
  if (heights.length > 0) pillText = `${displayKind} ${heights.slice(0, 3).map((h) => `${h}p`).join("/")}`;
  else if (s.quality && !displayKind.includes(s.quality)) pillText = `${displayKind} ${s.quality}`;

  return {
    effectiveScore: score, tier, displayKind, pillText,
    isEncrypted: false, hasVideoAndAudio, isAudioOnly: false, isRealMaster,
    maxHeight, heights, hasSubs
  };
}

function getAllStreamsMerged() {
  const map = new Map();
  for (const s of (tabState.streams || [])) {
    if (s && s.url) map.set(s.url, s);
  }
  for (const ds of domStreams) {
    if (ds && ds.url && !map.has(ds.url)) map.set(ds.url, ds);
  }
  const list = Array.from(map.values());
  if (sortMode === "newest") {
    list.sort((a, b) => (b.ts || 0) - (a.ts || 0) || analyzeStream(b).effectiveScore - analyzeStream(a).effectiveScore);
  } else {
    list.sort((a, b) => analyzeStream(b).effectiveScore - analyzeStream(a).effectiveScore || (b.ts || 0) - (a.ts || 0));
  }
  return list;
}

function getBestRankedStream(all) {
  const list = all || getAllStreamsMerged();
  const candidates = list.filter((s) => {
    const info = analyzeStream(s);
    return !info.isAudioOnly && !s.isJunk && !info.isEncrypted;
  });
  const pool = candidates.length > 0 ? candidates : list;
  if (pool.length === 0) return null;
  return [...pool].sort((a, b) => analyzeStream(b).effectiveScore - analyzeStream(a).effectiveScore || (b.ts || 0) - (a.ts || 0))[0];
}

function getTopStream() {
  return getBestRankedStream();
}

function setHeroState(kind, text) {
  heroStatus.className = `hero-status${kind ? ` hero-status--${kind}` : ""}`;
  statusDot.className = `status-indicator${kind ? ` status-indicator--${kind}` : ""}`;
  heroStatusText.textContent = text;
}

function renderSiteSubsSummary() {
  const subs = getNormalizedSiteSubs();
  const count = subs.length;
  tabSiteSubs.textContent = count > 0 ? `Site (${count})` : "Site";

  if (count === 0) {
    subEntrySummary.textContent = "Site & External";
  } else {
    const want = getWantedLangs();
    const byLang = new Map();
    for (const s of subs) {
      const key = s.lang || "und";
      byLang.set(key, (byLang.get(key) || 0) + 1);
    }
    const preferredParts = [];
    for (const l of want) {
      if (byLang.has(l)) preferredParts.push(`${byLang.get(l)} ${normalizeLang(l).langName}`);
    }
    if (preferredParts.length > 0 && byLang.size > preferredParts.length) {
      subEntrySummary.textContent = `${preferredParts.join(", ")} · ${count} site`;
    } else if (preferredParts.length > 0) {
      subEntrySummary.textContent = `${preferredParts.join(", ")} (site)`;
    } else {
      subEntrySummary.textContent = `${count} site version${count === 1 ? "" : "s"}`;
    }
  }

  if (currentView === "picker" && pickerTab === "site") {
    renderSiteSubsTab();
  }
}

function renderStreams() {
  const all = getAllStreamsMerged();
  const mainStreams = all.filter((s) => {
    const r = analyzeStream(s);
    return !r.isAudioOnly && !s.isJunk;
  });
  const hiddenStreams = all.filter((s) => {
    const r = analyzeStream(s);
    return r.isAudioOnly || s.isJunk;
  });
  const visible = mainStreams.length > 0
    ? (showHiddenClips ? mainStreams.concat(hiddenStreams) : mainStreams)
    : all;

  streamCountLbl.textContent = mainStreams.length > 0
    ? `Streams (${mainStreams.length})`
    : (all.length > 0 ? `Streams (${all.length})` : "Streams");

  sortGroup.hidden = all.length < 2;
  clearStreamsBtn.hidden = all.length === 0;
  renderSiteSubsSummary();

  const label = PLAYER_LABELS[selectedPlayer];
  const hasHttpTab = Boolean(activeTab && activeTab.url && /^https?:\/\//i.test(activeTab.url));
  setAnchorDisabled(playPageBtn, !hasHttpTab);
  setAnchorDisabled(playPageFooterBtn, !hasHttpTab);
  if (hasHttpTab) {
    const pageHref = buildLaunchHref({ url: activeTab.url, referer: "", origin: "" }, { isPage: true });
    playPageBtn.href = pageHref;
    playPageFooterBtn.href = pageHref;
  }

  if (all.length === 0) {
    setHeroState("", "Waiting for Video");
    setAnchorDisabled(playTopBtn, true);
    playTopLabel.textContent = "Waiting for Video…";
    playPageBtn.hidden = !hasHttpTab;
    footerPageRow.hidden = true;
    streamList.innerHTML = "";
    streamList.appendChild(makeEmptyCell(
      "No Streams Detected",
      "Tap Play on the video page to detect streams automatically."
    ));
    return;
  }

  const top = getBestRankedStream(all);
  const topRank = top ? analyzeStream(top) : null;
  if (topRank && topRank.isEncrypted) {
    setHeroState("warn", "Encrypted Playlist Detected");
  } else if (topRank) {
    const avNote = topRank.hasVideoAndAudio ? " · Video + Audio" : "";
    setHeroState("ready", `Ready · ${topRank.pillText}${avNote}`);
  } else {
    setHeroState("ready", "Ready");
  }

  setAnchorDisabled(playTopBtn, !top);
  if (top) playTopBtn.href = buildLaunchHref(top);
  playTopLabel.textContent = `Play in ${label}`;
  playPageBtn.hidden = true;
  footerPageRow.hidden = !hasHttpTab;
  streamList.innerHTML = "";

  visible.forEach((s) => {
    const rank = analyzeStream(s);
    const isBestStream = Boolean(top && s.url === top.url && !rank.isEncrypted && !rank.isAudioOnly && !s.isJunk);
    const displayTier = isBestStream && rank.tier === "good" ? "best" : rank.tier;

    const row = document.createElement("div");
    row.className = `list-row stream-row stream-row--${displayTier}`;

    const urlDiv = document.createElement("div");
    urlDiv.className = "stream-url";
    urlDiv.textContent = shortHost(s.url);
    urlDiv.title = s.url;

    const meta = document.createElement("div");
    meta.className = "stream-meta";

    const tierPill = document.createElement("span");
    tierPill.className = `tier-pill tier-pill--${displayTier}`;
    if (rank.isEncrypted) {
      tierPill.appendChild(ICONS.warn());
      tierPill.appendChild(document.createTextNode("Encrypted"));
    } else {
      tierPill.textContent = isBestStream ? `Best · ${rank.pillText}` : rank.pillText;
    }
    meta.appendChild(tierPill);

    const addMetaItem = (content, extraClass) => {
      const span = document.createElement("span");
      span.className = `stream-meta-item${extraClass ? ` ${extraClass}` : ""}`;
      if (typeof content === "string") span.textContent = content;
      else span.appendChild(content);
      meta.appendChild(span);
    };

    if (rank.hasVideoAndAudio) addMetaItem("Video + Audio", "av-tag");
    if (rank.hasSubs) addMetaItem("+HLS Subs", "meta-accent");
    if (s.sizeBytes > 0) addMetaItem(formatSize(s.sizeBytes));
    if (s.ts && (Date.now() - s.ts) < 45000) addMetaItem("New", "meta-new");
    else if (s.ts) addMetaItem(formatAge(s.ts));

    const bottom = document.createElement("div");
    bottom.className = "stream-bottom";

    const refSpan = document.createElement("span");
    refSpan.className = "stream-ref";
    let refHost = "No referer";
    if (s.referer) {
      try { refHost = new URL(s.referer).hostname; } catch { refHost = s.referer; }
    }
    refSpan.textContent = refHost;

    const actions = document.createElement("div");
    actions.className = "stream-actions";

    const hdrBtn = document.createElement("button");
    hdrBtn.type = "button";
    hdrBtn.className = "row-tap-btn";
    hdrBtn.textContent = "Headers";
    hdrBtn.title = "Copy mpv.conf Referer/Origin header lines";
    hdrBtn.setAttribute("aria-label", `Copy mpv.conf headers for ${shortHost(s.url)}`);
    hdrBtn.addEventListener("click", async () => {
      const ref = s.referer || (activeTab && activeTab.url ? activeTab.url : "");
      let ori = s.origin || "";
      if (!ori && ref) {
        try { ori = new URL(ref).origin; } catch {}
      }
      const lines = [];
      if (ref) lines.push(`referrer=${ref}`);
      if (ori) lines.push(`http-header-fields=Origin: ${ori}`);
      const txt = lines.join("\n") || s.url;
      try {
        await navigator.clipboard.writeText(txt);
        hdrBtn.textContent = "Copied";
        hdrBtn.classList.add("row-tap-btn--copied");
        showStatus("Copied mpv.conf header lines.");
        setTimeout(() => {
          hdrBtn.textContent = "Headers";
          hdrBtn.classList.remove("row-tap-btn--copied");
        }, 1200);
      } catch {
        showStatus("Unable to copy headers.");
      }
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "row-tap-btn";
    copyBtn.textContent = "Copy";
    copyBtn.setAttribute("aria-label", `Copy URL for ${shortHost(s.url)}`);
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(s.url);
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("row-tap-btn--copied");
        showStatus("Copied stream URL.");
        setTimeout(() => {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("row-tap-btn--copied");
        }, 1200);
      } catch {
        showStatus("Unable to copy URL.");
      }
    });

    const playBtn = document.createElement("a");
    playBtn.href = buildLaunchHref(s);
    playBtn.className = "row-tap-btn row-tap-btn--play";
    playBtn.setAttribute("role", "button");
    playBtn.setAttribute("aria-label", `Play ${shortHost(s.url)} in ${label}`);
    playBtn.appendChild(ICONS.play());
    playBtn.addEventListener("click", () => {
      playBtn.href = buildLaunchHref(s);
      onSyncLaunchTap(s);
    });

    actions.appendChild(hdrBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(playBtn);
    bottom.appendChild(refSpan);
    bottom.appendChild(actions);

    row.appendChild(urlDiv);
    row.appendChild(meta);
    row.appendChild(bottom);
    streamList.appendChild(row);
  });

  if (mainStreams.length > 0 && hiddenStreams.length > 0) {
    const tBtn = document.createElement("button");
    tBtn.type = "button";
    tBtn.className = "list-row disclosure-row";
    tBtn.textContent = showHiddenClips
      ? `Hide Audio & Short Clips (${hiddenStreams.length})`
      : `Show Audio & Short Clips (${hiddenStreams.length})`;
    tBtn.addEventListener("click", () => {
      showHiddenClips = !showHiddenClips;
      renderStreams();
    });
    streamList.appendChild(tBtn);
  }

  visible
    .filter((s) => !s.isAudio && !s.isJunk && (/\.m3u8/i.test(s.url) || s.kind === "MASTER" || s.kind === "HLS"))
    .slice(0, 8)
    .forEach((s) => probeMasterPlaylist(s));
}

function extractHlsSubtitlesFromText(text, baseUrl, referer) {
  const out = [];
  if (!text || !text.includes("#EXT-X-MEDIA")) return out;
  for (const line of text.split(/\r?\n/)) {
    if (!/^#EXT-X-MEDIA:/i.test(line) || !/TYPE=SUBTITLES/i.test(line)) continue;
    const uriM = line.match(/URI="([^"]+)"/i);
    if (!uriM || !uriM[1]) continue;
    try {
      const abs = new URL(uriM[1], baseUrl).href;
      const nameM = line.match(/NAME="([^"]+)"/i);
      const langM = line.match(/LANGUAGE="([^"]+)"/i);
      out.push({
        url: abs,
        label: (nameM && nameM[1]) || "",
        lang: (langM && langM[1]) || "",
        format: /\.vtt(\?|$)/i.test(abs) ? "vtt" : (/\.srt(\?|$)/i.test(abs) ? "srt" : "hls"),
        qualityTag: "HLS",
        hi: /SDH|CC|HEARING/i.test((nameM && nameM[1]) || ""),
        referer: referer || baseUrl,
        originType: "hls"
      });
    } catch {}
  }
  return out;
}

async function probeMasterPlaylist(stream) {
  if (!stream || !stream.url || probedCache.has(stream.url)) return;
  probedCache.set(stream.url, { state: "pending", heights: [], hasSubs: false, isRealMaster: false, isMediaPlaylist: false, hasAudio: false, isAudioOnly: false });

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3000);
  try {
    const resp = await fetch(stream.url, { signal: ctrl.signal });
    if (!resp.ok) {
      probedCache.set(stream.url, { state: "fail", heights: [], hasSubs: false, isRealMaster: false, isMediaPlaylist: false, hasAudio: false, isAudioOnly: false });
      return;
    }
    const ct = (resp.headers.get("content-type") || "").toLowerCase();
    const text = await resp.text();
    const trimmed = text.trimStart();

    if (!trimmed.startsWith("#EXTM3U")) {
      if (!trimmed || ct.includes("text/html") || ct.includes("application/json") || /^<!doctype|^<html|^<\?xml|^[\[{]/i.test(trimmed)) {
        probedCache.set(stream.url, { state: "fail", heights: [], hasSubs: false, isRealMaster: false, isMediaPlaylist: false, hasAudio: false, isAudioOnly: false });
        return;
      }
      probedCache.set(stream.url, { state: "encrypted", heights: [], hasSubs: false, isRealMaster: false, isMediaPlaylist: false, hasAudio: false, isAudioOnly: false });
      renderStreams();
      return;
    }
    const isRealMaster = /#EXT-X-STREAM-INF/i.test(text);
    const isMediaPlaylist = !isRealMaster && /#EXTINF:/i.test(text);
    const set = new Set();
    for (const m of text.matchAll(/RESOLUTION=\d+x(\d+)/gi)) {
      const h = parseInt(m[1], 10);
      if (Number.isFinite(h) && h > 0) set.add(h);
    }
    const heights = Array.from(set).sort((a, b) => b - a);
    const hlsSubs = extractHlsSubtitlesFromText(text, stream.url, stream.referer || "");
    const hasSubs = hlsSubs.length > 0 || /#EXT-X-MEDIA:[^\r\n]*TYPE=SUBTITLES/i.test(text);
    const hasSeparateAudio = /#EXT-X-MEDIA:[^\r\n]*TYPE=AUDIO/i.test(text);
    const hasMuxedAudio = /CODECS="[^"]*(mp4a|ac-3|ec-3|opus|aac)/i.test(text);
    const hasVideoCodec = /CODECS="[^"]*(avc1|hvc1|hev1|vp09|av01|mp4v)/i.test(text);
    const isAudioOnly = (isRealMaster && hasMuxedAudio && !hasVideoCodec && heights.length === 0)
      || (isMediaPlaylist && /#EXT-X-MAP:[^\r\n]*audio/i.test(text));
    const hasAudio = !isAudioOnly && (isRealMaster || hasSeparateAudio || hasMuxedAudio);

    probedCache.set(stream.url, { state: "done", heights, hasSubs, isRealMaster, isMediaPlaylist, hasAudio, isAudioOnly });

    if (hlsSubs.length > 0 && activeTab && activeTab.id) {
      chrome.runtime.sendMessage({
        action: "recordSiteSubs",
        tabId: activeTab.id,
        subs: hlsSubs,
        frameUrl: stream.referer || stream.url
      }).catch(() => {});
    }

    renderStreams();
  } catch {
    probedCache.set(stream.url, { state: "fail", heights: [], hasSubs: false, isRealMaster: false, isMediaPlaylist: false, hasAudio: false, isAudioOnly: false });
  } finally {
    clearTimeout(timer);
  }
}

async function scanDomVideos() {
  if (!activeTab || !chrome.scripting) return;
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: activeTab.id, allFrames: true },
      func: () => {
        const videos = [];
        const subs = [];
        const addVid = (src) => {
          if (!src || !/^https?:\/\//i.test(src)) return;
          videos.push({ url: src, referer: location.href, origin: location.origin });
        };
        const thumbRe = /(thumb(?:nail)?s?|sprites?|storyboards?|trickplay|previews?|chapters?|metadata)/i;
        document.querySelectorAll("video").forEach((v) => {
          addVid(v.currentSrc || v.src);
          v.querySelectorAll("source").forEach((s) => addVid(s.src));
        });
        document.querySelectorAll("track").forEach((t) => {
          const kind = (t.kind || "").toLowerCase();
          if (kind && kind !== "subtitles" && kind !== "captions") return;
          const raw = t.getAttribute("src") || t.src || "";
          if (!raw) return;
          try {
            const abs = new URL(raw, location.href).href;
            if (!/^https?:\/\//i.test(abs) || thumbRe.test(abs)) return;
            subs.push({
              url: abs,
              label: (t.label || "").trim(),
              lang: (t.srclang || "").trim(),
              referer: location.href,
              originType: "dom-track",
              active: Boolean(t.default)
            });
          } catch {}
        });
        try {
          const entries = performance.getEntriesByType("resource") || [];
          for (const e of entries) {
            const u = e && e.name ? String(e.name) : "";
            if (!/^https?:\/\//i.test(u) || thumbRe.test(u)) continue;
            if (/\.(srt|vtt|ass|ssa)(\?|#|$)/i.test(u)) {
              subs.push({ url: u, label: "", lang: "", referer: location.href, originType: "perf", active: true });
            }
          }
        } catch {}
        return { videos, subs };
      }
    });

    const collected = [];
    const seen = new Set();
    const foundSubs = [];
    for (const r of (results || [])) {
      const payload = r && r.result ? r.result : null;
      if (!payload) continue;
      for (const item of (Array.isArray(payload.videos) ? payload.videos : [])) {
        if (!item.url || seen.has(item.url) || /googlevideo\.com\/videoplayback/i.test(item.url)) continue;
        seen.add(item.url);
        const isJunk = /(\/intro|\/trailer|\/teaser|\/promo)/i.test(item.url);
        collected.push({
          url: item.url,
          referer: item.referer || "",
          origin: item.origin || "",
          kind: /\.m3u8/i.test(item.url) ? "HLS" : (/\.mpd/i.test(item.url) ? "DASH" : "MP4"),
          quality: "",
          sizeBytes: 0,
          isAudio: false,
          isJunk,
          score: isJunk ? -80 : (/\.m3u8/i.test(item.url) ? 70 : 25),
          ts: Date.now()
        });
      }
      for (const sub of (Array.isArray(payload.subs) ? payload.subs : [])) {
        if (sub && sub.url) foundSubs.push(sub);
      }
    }
    domStreams = collected;
    if (foundSubs.length > 0 && activeTab && activeTab.id) {
      chrome.runtime.sendMessage({
        action: "recordSiteSubs",
        tabId: activeTab.id,
        subs: foundSubs,
        frameUrl: activeTab.url || ""
      }).catch(() => {});
    }
    if (collected.length > 0) renderStreams();
  } catch {}
}

async function triggerSubtitleDownload(url, suggestedName) {
  const safeName = (suggestedName || "subtitle.srt").replace(/[\\/:*?"<>|]/g, " ").replace(/\s{2,}/g, " ").trim();
  try {
    if (chrome.downloads && chrome.downloads.download) {
      await chrome.downloads.download({ url, filename: safeName, saveAs: false });
      showView("home");
      showStatus(`Downloaded ${safeName}. Pick it in mpv Subtitles.`);
      return;
    }
  } catch {}
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = safeName;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { try { a.remove(); } catch {} }, 400);
    showView("home");
    showStatus(`Opened download for ${safeName}.`);
  } catch {
    showStatus("Subtitle download failed.");
  }
}

function setPickerTab(tab) {
  pickerTab = tab === "external" ? "external" : "site";
  const isSite = pickerTab === "site";
  tabSiteSubs.setAttribute("aria-selected", String(isSite));
  tabSiteSubs.setAttribute("aria-pressed", String(isSite));
  tabExternalSubs.setAttribute("aria-selected", String(!isSite));
  tabExternalSubs.setAttribute("aria-pressed", String(!isSite));
  siteTabPanel.hidden = !isSite;
  externalTabPanel.hidden = isSite;

  if (isSite) {
    renderSiteSubsTab();
  } else {
    const curQ = pickerTitleInput.value.trim();
    const hasCached = lastSearchedQuery && curQ === lastSearchedQuery && matchList.querySelector("button.list-row");
    if (!hasCached) searchMatches();
  }
}

function renderSiteSubsTab() {
  const subs = getNormalizedSiteSubs();
  siteSubList.innerHTML = "";

  if (subs.length === 0) {
    siteControlsBar.hidden = true;
    siteListLabel.textContent = "From This Site";
    pickerStatus.textContent = "0 captured";
    siteSubList.appendChild(makeEmptyCell(
      "No Website Subtitles Yet",
      "Play the video or open its subtitle menu on the page, or search external providers.",
      { label: "Search External Subtitles", onClick: () => setPickerTab("external") }
    ));
    return;
  }

  siteControlsBar.hidden = false;
  const langCounts = new Map();
  for (const s of subs) {
    const key = s.lang || "und";
    const cur = langCounts.get(key) || { lang: key, langName: s.langName || "Unknown", count: 0 };
    cur.count++;
    langCounts.set(key, cur);
  }

  const wanted = getWantedLangs();
  const langList = Array.from(langCounts.values()).sort((a, b) => {
    const aWant = wanted.indexOf(a.lang);
    const bWant = wanted.indexOf(b.lang);
    if (aWant !== -1 && bWant === -1) return -1;
    if (bWant !== -1 && aWant === -1) return 1;
    if (aWant !== -1 && bWant !== -1) return aWant - bWant;
    if (a.lang === "und" && b.lang !== "und") return 1;
    if (b.lang === "und" && a.lang !== "und") return -1;
    return b.count - a.count || a.langName.localeCompare(b.langName);
  });

  const prevVal = siteLangUserChosen ? siteLangFilter.value : null;
  siteLangFilter.innerHTML = "";

  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = `All Languages (${subs.length})`;
  siteLangFilter.appendChild(allOpt);
  for (const g of langList) {
    const opt = document.createElement("option");
    opt.value = g.lang;
    opt.textContent = `${g.langName} (${g.count})`;
    siteLangFilter.appendChild(opt);
  }

  if (prevVal && Array.from(siteLangFilter.options).some((o) => o.value === prevVal)) {
    siteLangFilter.value = prevVal;
  } else {
    let autoVal = "all";
    for (const l of wanted) {
      if (langCounts.has(l)) { autoVal = l; break; }
    }
    if (autoVal === "all" && langList.length === 1) autoVal = langList[0].lang;
    siteLangFilter.value = autoVal;
  }

  const selectedLang = siteLangFilter.value;
  const qFilter = siteSubFilter.value.trim().toLowerCase();
  const sVal = parseInt(pickerSeasonInput.value, 10) || 0;
  const eVal = parseInt(pickerEpisodeInput.value, 10) || 0;

  let filtered = selectedLang === "all" ? subs : subs.filter((s) => (s.lang || "und") === selectedLang);
  if (qFilter) {
    filtered = filtered.filter((s) => `${s.name} ${s.langName} ${s.qualityTag} ${s.format}`.toLowerCase().includes(qFilter));
  }
  filtered.sort((a, b) => scoreSiteSub(b, subLangSel.value, sVal, eVal) - scoreSiteSub(a, subLangSel.value, sVal, eVal) || a.name.localeCompare(b.name));

  const shown = filtered.slice(0, 80);
  siteListLabel.textContent = `From This Site (${filtered.length})`;
  pickerStatus.textContent = `${filtered.length} found`;

  if (shown.length === 0) {
    siteSubList.appendChild(makeEmptyCell("", `No website subtitles match "${siteSubFilter.value.trim()}".`));
    return;
  }

  const topStream = getTopStream();
  shown.forEach((sub) => {
    const mismatch = detectEpisodeMismatch(sub.name, sVal, eVal);
    const isSelected = Boolean(lockedSub && lockedSub.url === sub.url);
    const ext = /^(vtt|ass|ssa)$/i.test(sub.format) ? `.${sub.format}` : ".srt";
    const tag = sub.lang2 ? `[${sub.lang2.toUpperCase()}] ` : "";
    const subObj = {
      url: sub.url,
      name: sub.name,
      lang: sub.lang,
      source: "Site",
      referer: sub.referer || (activeTab && activeTab.url ? activeTab.url : ""),
      label: `${tag}${sub.name} · Site`
    };

    const row = document.createElement("div");
    row.className = `list-row sub-row-split${isSelected ? " picker-row--selected" : ""}`;

    const useBridgeLaunch = launchMode === "bridge" && Boolean(topStream);
    const pickEl = document.createElement(useBridgeLaunch ? "a" : "button");
    pickEl.className = "sub-row-pick";
    if (useBridgeLaunch) {
      pickEl.href = buildLaunchHref(topStream, { subOverride: subObj });
      pickEl.style.textDecoration = "none";
      pickEl.setAttribute("role", "button");
    } else {
      pickEl.type = "button";
    }

    const main = document.createElement("div");
    main.className = "picker-row-main";

    const titleEl = document.createElement("div");
    titleEl.className = "picker-row-title";
    titleEl.textContent = sub.name;
    titleEl.title = sub.name;

    const metaRow = document.createElement("div");
    metaRow.className = "sub-meta-row";
    const addBadge = (text, cls) => {
      const sp = document.createElement("span");
      sp.className = `sub-badge${cls ? ` ${cls}` : ""}`;
      sp.textContent = text;
      metaRow.appendChild(sp);
    };
    if (sub.langName && sub.langName !== "Unknown") addBadge(sub.langName, "sub-badge--lang");
    if (sub.qualityTag) addBadge(sub.qualityTag);
    if (sub.format) addBadge(sub.format.toUpperCase());
    if (sub.hi) addBadge("HI");
    if (sub.active) addBadge("Active", "sub-badge--active");
    if (mismatch) addBadge(mismatch, "sub-badge--warn");

    main.appendChild(titleEl);
    main.appendChild(metaRow);
    pickEl.appendChild(main);
    if (isSelected) pickEl.appendChild(ICONS.check("row-check"));
    else if (useBridgeLaunch) pickEl.appendChild(ICONS.chevron());

    pickEl.addEventListener("click", () => {
      if (launchMode === "bridge") {
        // skipRender=true so we NEVER destroy this clicked <a> before Chromium follows its href!
        setLockedSub(subObj, true, true);
        if (topStream) {
          if (pickEl.tagName === "A") pickEl.href = buildLaunchHref(topStream, { subOverride: subObj });
          onSyncLaunchTap(topStream, { subOverride: subObj });
        } else {
          renderStreams();
          showView("home");
          showStatus(`Selected "${sub.name}" for next Play.`);
        }
      } else {
        triggerSubtitleDownload(sub.url, `${tag}${sub.name}${ext}`);
      }
    });

    row.appendChild(pickEl);
    if (launchMode !== "bridge") {
      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "sub-row-dl";
      dlBtn.title = "Download subtitle file";
      dlBtn.setAttribute("aria-label", `Download ${sub.name}`);
      dlBtn.appendChild(ICONS.download());
      dlBtn.addEventListener("click", () => {
        triggerSubtitleDownload(sub.url, `${tag}${sub.name}${ext}`);
      });
      row.appendChild(dlBtn);
    }
    siteSubList.appendChild(row);
  });
}

function renderSubPickList() {
  subPickList.innerHTML = "";
  if (!activeMatch && !isKeywordMode) return;

  const sVal = parseInt(pickerSeasonInput.value, 10) || 0;
  const eVal = parseInt(pickerEpisodeInput.value, 10) || 0;
  const wanted = getWantedLangs();
  const wanted2 = wanted.map((l) => LANG2_MAP[l] || l);
  let filtered = allLangsEnabled
    ? cachedMatchSubs
    : cachedMatchSubs.filter((s) => wanted.includes(s.lang) || (s.lang2 && wanted2.includes(s.lang2)));

  subFilterInput.hidden = !(filtered.length > 5 || subFilterInput.value.trim());
  const qFilter = subFilterInput.value.trim().toLowerCase();
  if (qFilter) {
    filtered = filtered.filter((s) => `${s.source} ${s.lang} ${s.langName} ${s.name}`.toLowerCase().includes(qFilter));
  }

  const shown = filtered.slice(0, 50);
  if (shown.length === 0) {
    subSectionLabel.textContent = "Download Subtitle (0)";
    const msg = qFilter
      ? `No subtitles match "${subFilterInput.value.trim()}".`
      : `No ${wanted.join("/")} subtitles found. Turn on All or try Search by Keywords.`;
    subPickList.appendChild(makeEmptyCell("", msg));
    return;
  }
  const topStream = getTopStream();
  subSectionLabel.textContent = launchMode === "bridge"
    ? `Tap Subtitle to Play (${shown.length})`
    : `Download Subtitle (${shown.length})`;

  shown.forEach((sub) => {
    const mismatch = activeMatch && activeMatch.type === "series" ? detectEpisodeMismatch(sub.name, sVal, eVal) : null;
    const isSelected = Boolean(lockedSub && lockedSub.url === sub.url);
    const tag = sub.lang2 ? `[${sub.lang2.toUpperCase()}] ` : "";
    const ext = sub.isZip ? ".zip" : (sub.isGz ? ".srt.gz" : ".srt");
    const subObj = {
      url: sub.url,
      name: sub.name,
      lang: sub.lang,
      source: sub.source,
      referer: "",
      label: `${tag}${sub.name} · ${sub.source}`
    };

    const row = document.createElement("div");
    row.className = `list-row sub-row-split${isSelected ? " picker-row--selected" : ""}`;

    const useBridgeLaunch = launchMode === "bridge" && Boolean(topStream);
    const pickEl = document.createElement(useBridgeLaunch ? "a" : "button");
    pickEl.className = "sub-row-pick";
    if (useBridgeLaunch) {
      pickEl.href = buildLaunchHref(topStream, { subOverride: subObj });
      pickEl.style.textDecoration = "none";
      pickEl.setAttribute("role", "button");
    } else {
      pickEl.type = "button";
    }

    const main = document.createElement("div");
    main.className = "picker-row-main";

    const titleEl = document.createElement("div");
    titleEl.className = "picker-row-title";
    titleEl.textContent = sub.name;
    titleEl.title = sub.name;

    const metaRow = document.createElement("div");
    metaRow.className = "sub-meta-row";
    const addBadge = (text, cls) => {
      const sp = document.createElement("span");
      sp.className = `sub-badge${cls ? ` ${cls}` : ""}`;
      sp.textContent = text;
      metaRow.appendChild(sp);
    };
    addBadge(sub.langName && sub.langName !== "Unknown" ? sub.langName : sub.lang.toUpperCase(), "sub-badge--lang");
    addBadge(sub.source);
    if (sub.qualityTag) addBadge(sub.qualityTag);
    if (sub.hi) addBadge("HI");
    if (mismatch) addBadge(mismatch, "sub-badge--warn");

    main.appendChild(titleEl);
    main.appendChild(metaRow);
    pickEl.appendChild(main);
    if (isSelected) pickEl.appendChild(ICONS.check("row-check"));
    else if (useBridgeLaunch) pickEl.appendChild(ICONS.chevron());

    pickEl.addEventListener("click", () => {
      if (launchMode === "bridge") {
        // skipRender=true so we NEVER destroy this clicked <a> before Chromium follows its href!
        setLockedSub(subObj, true, true);
        if (topStream) {
          if (pickEl.tagName === "A") pickEl.href = buildLaunchHref(topStream, { subOverride: subObj });
          onSyncLaunchTap(topStream, { subOverride: subObj });
        } else {
          renderStreams();
          showView("home");
          showStatus(`Selected "${sub.name}" for next Play.`);
        }
      } else {
        triggerSubtitleDownload(sub.url, `${tag}${sub.name}${ext}`);
      }
    });

    row.appendChild(pickEl);
    if (launchMode !== "bridge") {
      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "sub-row-dl";
      dlBtn.title = "Download subtitle file";
      dlBtn.setAttribute("aria-label", `Download ${sub.name}`);
      dlBtn.appendChild(ICONS.download());
      dlBtn.addEventListener("click", () => {
        triggerSubtitleDownload(sub.url, `${tag}${sub.name}${ext}`);
      });
      row.appendChild(dlBtn);
    }
    subPickList.appendChild(row);
  });
}

async function fetchOsV3(match, sNum, eNum) {
  try {
    const url = match.type === "series"
      ? `https://opensubtitles-v3.strem.io/subtitles/series/${match.id}:${sNum}:${eNum}.json`
      : `https://opensubtitles-v3.strem.io/subtitles/movie/${match.id}.json`;
    const r = await fetch(url);
    if (!r.ok) return [];
    const data = await r.json();
    return (Array.isArray(data.subtitles) ? data.subtitles : [])
      .filter((s) => s && s.url)
      .map((s) => {
        const langInfo = normalizeLang(s.lang || "");
        const rawName = s.subtitleFileName || s.movieReleaseName || `${match.name} (${s.releaseFormat || "OpenSubtitles"})`;
        const name = cleanSubDisplayName(rawName) || rawName;
        const idM = String(s.url).match(/\/file\/(\d+)/);
        return {
          source: "OpenSubtitles", lang: langInfo.lang, lang2: langInfo.lang2, langName: langInfo.langName,
          name, qualityTag: extractQualityTag(name) || (s.releaseFormat || ""),
          hi: /\b(sdh|hi|cc)\b/i.test(rawName), downloads: 0, url: s.url,
          dedupeKey: idM ? `os:${idM[1]}` : s.url, isZip: false, isGz: false, priority: 1
        };
      });
  } catch { return []; }
}

function findBestGestdownShow(shows, showName, year) {
  if (!Array.isArray(shows) || shows.length === 0 || !showName) return null;
  const normTarget = showName.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const slugTarget = showName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  let best = null;
  let bestScore = -1;
  for (const sh of shows) {
    if (!sh || !sh.id || !sh.name) continue;
    const rawName = String(sh.name).trim();
    const noYear = rawName.replace(/\s*\((?:19|20)\d{2}\)\s*$/, "").trim();
    const normName = noYear.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    let sc = 0;
    if (normName === normTarget) sc += 100;
    else if (sh.slug && String(sh.slug).toLowerCase() === slugTarget) sc += 95;
    else if (normName.startsWith(`${normTarget} `)) sc += 35;
    else if (normName.includes(normTarget)) sc += 15;
    else continue;
    if (year && rawName.includes(`(${year})`)) sc += 30;
    else if (!year && rawName === noYear) sc += 10;
    if (sc > bestScore) { bestScore = sc; best = sh; }
  }
  return bestScore >= 90 ? best : null;
}

async function fetchGestdown(match, sNum, eNum, lang3) {
  try {
    const lang2 = LANG2_MAP[lang3] || "en";
    const sr = await fetch(`https://api.gestdown.info/shows/search/${encodeURIComponent(match.name)}`);
    if (!sr.ok) return [];
    const sd = await sr.json();
    const show = findBestGestdownShow(sd && sd.shows, match.name, match.year || "");
    if (!show || !show.id) return [];
    const gr = await fetch(`https://api.gestdown.info/subtitles/get/${show.id}/${sNum}/${eNum}/${lang2}`);
    if (!gr.ok) return [];
    const gd = await gr.json();
    const seTag = `S${String(sNum).padStart(2, "0")}E${String(eNum).padStart(2, "0")}`;
    const langInfo = normalizeLang(lang3);
    return (Array.isArray(gd.matchingSubtitles) ? gd.matchingSubtitles : [])
      .filter((s) => s && s.subtitleId)
      .map((s) => {
        const ver = s.version || s.release || "WEB";
        const name = cleanSubDisplayName(`${show.name} ${seTag} ${ver}`);
        return {
          source: "Addic7ed", lang: langInfo.lang, lang2: langInfo.lang2, langName: langInfo.langName,
          name, qualityTag: extractQualityTag(ver), hi: Boolean(s.hearingImpaired),
          downloads: parseInt(s.downloadCount, 10) || 0,
          url: `https://api.gestdown.info/subtitles/download/${s.subtitleId}`,
          dedupeKey: `add:${s.subtitleId}`, isZip: false, isGz: false, priority: 0
        };
      });
  } catch { return []; }
}

async function fetchOsRest(url) {
  try {
    const r = await fetch(url, { headers: { "X-User-Agent": "TemporaryUserAgent" } });
    if (!r.ok) return [];
    const arr = await r.json();
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((s) => s && s.SubDownloadLink)
      .sort((a, b) => (parseInt(b.SubDownloadsCnt, 10) || 0) - (parseInt(a.SubDownloadsCnt, 10) || 0))
      .map((s) => {
        const langInfo = normalizeLang(s.SubLanguageID || s.ISO639 || "");
        const rawName = s.SubFileName || s.MovieReleaseName || `Subtitle ${s.IDSubtitleFile}`;
        const name = cleanSubDisplayName(rawName) || rawName;
        return {
          source: "OpenSubtitles", lang: langInfo.lang, lang2: langInfo.lang2, langName: langInfo.langName,
          name, qualityTag: extractQualityTag(name),
          hi: s.SubHearingImpaired === "1" || s.SubHearingImpaired === 1,
          downloads: parseInt(s.SubDownloadsCnt, 10) || 0,
          url: s.SubDownloadLink, dedupeKey: s.IDSubtitleFile ? `os:${s.IDSubtitleFile}` : s.SubDownloadLink,
          isZip: false, isGz: true, priority: 2
        };
      });
  } catch { return []; }
}

async function fetchYifyYts(imdbId, wantLangs, includeAll) {
  const tryPage = async (name, pageUrl, zipPrefix) => {
    try {
      const r = await fetch(pageUrl);
      if (!r.ok) return [];
      const html = await r.text();
      const rows = html.match(/<tr[^>]*data-id="\d+"[^>]*>[\s\S]*?<\/tr>/g) || [];
      const out = [];
      for (const row of rows) {
        const lm = row.match(/sub-lang">\s*([^<]+?)\s*</i);
        const hm = row.match(/href="\/subtitles\/([^"]+)"/i);
        if (!lm || !hm) continue;
        const langInfo = normalizeLang(lm[1]);
        if (!includeAll && !wantLangs.includes(langInfo.lang)) continue;
        const slug = hm[1];
        const rm = row.match(/rating-cell[^>]*>\s*<span[^>]*>\s*(-?\d+)\s*</i);
        const relMatch = row.match(/<a[^>]*href="\/subtitles\/[^"]+"[^>]*>([\s\S]*?)<\/a>/i);
        const rawName = relMatch ? relMatch[1].replace(/<[^>]+>/g, " ").replace(/^\s*subtitle\s*/i, "").replace(/\s+/g, " ").trim() : slug;
        const cleanName = cleanSubDisplayName(rawName) || slug;
        out.push({
          source: name, lang: langInfo.lang, lang2: langInfo.lang2, langName: langInfo.langName,
          name: cleanName, qualityTag: extractQualityTag(cleanName), hi: /\b(sdh|hi|cc)\b/i.test(rawName),
          downloads: rm ? parseInt(rm[1], 10) : 0, url: `${zipPrefix}${slug}.zip`,
          dedupeKey: `${name}:${slug}`, isZip: true, isGz: false, priority: 1
        });
      }
      out.sort((a, b) => b.downloads - a.downloads);
      return out.slice(0, 20);
    } catch { return []; }
  };
  const y = await tryPage("YIFY", `https://yifysubtitles.ch/movie-imdb/${imdbId}`, "https://yifysubtitles.ch/subtitle/");
  if (y.length > 0) return y;
  return await tryPage("YTS", `https://yts-subs.com/movie-imdb/${imdbId}`, "https://subtitles.yts-subs.com/subtitles/");
}

async function fetchSubdl(apiKey, match, sNum, eNum, wantLangs, includeAll) {
  if (!apiKey) return [];
  try {
    const type = match.type === "series" ? "tv" : "movie";
    let qs = `api_key=${encodeURIComponent(apiKey)}&imdb_id=${encodeURIComponent(match.id)}&type=${type}`;
    if (!includeAll && wantLangs.length > 0) {
      qs += `&languages=${encodeURIComponent(wantLangs.map((l) => (LANG2_MAP[l] || "en").toUpperCase()).join(","))}`;
    }
    if (type === "tv") qs += `&season_number=${sNum}&episode_number=${eNum}`;
    const r = await fetch(`https://api.subdl.com/api/v1/subtitles?${qs}`);
    if (!r.ok) return [];
    const data = await r.json();
    return (Array.isArray(data.subtitles) ? data.subtitles : [])
      .filter((s) => s && s.url)
      .slice(0, 20)
      .map((s) => {
        const langInfo = normalizeLang(s.language || s.lang || "en");
        const cleanName = cleanSubDisplayName(s.release_name || s.name || "SubDL");
        const dlUrl = /^https?:\/\//i.test(s.url) ? s.url : `https://dl.subdl.com${s.url}`;
        return {
          source: "SubDL", lang: langInfo.lang, lang2: langInfo.lang2, langName: langInfo.langName,
          name: cleanName, qualityTag: extractQualityTag(cleanName), hi: Boolean(s.hi),
          downloads: 0, url: dlUrl, dedupeKey: dlUrl, isZip: true, isGz: false, priority: 1
        };
      });
  } catch { return []; }
}

async function fetchWyzie(apiKey, match, sNum, eNum, wantLangs, includeAll) {
  if (!apiKey) return [];
  try {
    let qs = `id=${encodeURIComponent(match.id)}&key=${encodeURIComponent(apiKey)}`;
    if (match.type === "series") qs += `&season=${sNum}&episode=${eNum}`;
    if (!includeAll && wantLangs.length === 1) qs += `&language=${encodeURIComponent(LANG2_MAP[wantLangs[0]] || "en")}`;
    const r = await fetch(`https://sub.wyzie.ru/search?${qs}`);
    if (!r.ok) return [];
    const list = await r.json();
    if (!Array.isArray(list)) return [];
    return list
      .filter((s) => s && s.url)
      .slice(0, 30)
      .map((s) => {
        const langInfo = normalizeLang(s.language || s.display || "");
        const cleanName = cleanSubDisplayName(s.release || s.display || "Wyzie");
        return {
          source: "Wyzie", lang: langInfo.lang, lang2: langInfo.lang2, langName: langInfo.langName,
          name: cleanName, qualityTag: extractQualityTag(cleanName), hi: Boolean(s.isHearingImpaired),
          downloads: s.rank && typeof s.rank.score === "number" ? s.rank.score : 0,
          url: s.url, dedupeKey: s.url, isZip: false, isGz: false, priority: 0
        };
      });
  } catch { return []; }
}

function mergeAndRankExternalSubs(parts, isSeries, sNum, eNum) {
  const byKey = new Map();
  for (const list of parts) {
    for (const item of list) {
      if (!item || !item.url) continue;
      const key = item.dedupeKey || item.url;
      const prev = byKey.get(key);
      if (prev) {
        if (item.downloads > prev.downloads) prev.downloads = item.downloads;
        if (item.hi) prev.hi = true;
        if (!prev.qualityTag && item.qualityTag) prev.qualityTag = item.qualityTag;
        if (/strem\.io/i.test(item.url) && prev.isGz) {
          prev.url = item.url;
          prev.isGz = false;
        }
      } else {
        byKey.set(key, { ...item });
      }
    }
  }
  const merged = Array.from(byKey.values());
  merged.sort((a, b) => {
    const aMis = isSeries && detectEpisodeMismatch(a.name, sNum, eNum) ? 1 : 0;
    const bMis = isSeries && detectEpisodeMismatch(b.name, sNum, eNum) ? 1 : 0;
    if (aMis !== bMis) return aMis - bMis;
    if (subLangSel.value === "dual") {
      const aIsBn = a.lang === "ben" ? 0 : 1;
      const bIsBn = b.lang === "ben" ? 0 : 1;
      if (aIsBn !== bIsBn && a.priority === b.priority) return aIsBn - bIsBn;
    }
    return a.priority - b.priority || b.downloads - a.downloads;
  });
  return merged;
}

async function fetchSubsForMatch(match) {
  const mySeq = ++subSeq;
  activeMatch = match;
  isKeywordMode = false;
  subFilterInput.value = "";
  subFilterInput.hidden = true;
  subSection.hidden = false;
  subSectionLabel.textContent = launchMode === "bridge" ? "Subtitles" : "Download Subtitle";
  subPickList.innerHTML = "";
  subPickList.appendChild(makeEmptyCell("", "Searching subtitle providers…"));
  cachedMatchSubs = [];

  const s = parseInt(pickerSeasonInput.value, 10);
  const e = parseInt(pickerEpisodeInput.value, 10);
  const sNum = Number.isFinite(s) && s > 0 ? s : 1;
  const eNum = Number.isFinite(e) && e > 0 ? e : 1;
  const numId = String(match.id || "").replace(/^tt/i, "");
  const wantLangs = getWantedLangs();
  const includeAll = allLangsEnabled;
  const subdlKey = subdlKeyInput.value.trim();
  const wyzieKey = wyzieKeyInput.value.trim();

  const tasks = [fetchOsV3(match, sNum, eNum)];
  if (subdlKey) tasks.push(fetchSubdl(subdlKey, match, sNum, eNum, wantLangs, includeAll));
  if (wyzieKey) tasks.push(fetchWyzie(wyzieKey, match, sNum, eNum, wantLangs, includeAll));
  if (match.type === "movie") tasks.push(fetchYifyYts(match.id, wantLangs, includeAll));

  if (includeAll) {
    tasks.push(fetchOsRest(match.type === "series"
      ? `https://rest.opensubtitles.org/search/episode-${eNum}/imdbid-${numId}/season-${sNum}`
      : `https://rest.opensubtitles.org/search/imdbid-${numId}`));
  } else {
    wantLangs.forEach((l) => {
      tasks.push(fetchOsRest(match.type === "series"
        ? `https://rest.opensubtitles.org/search/episode-${eNum}/imdbid-${numId}/season-${sNum}/sublanguageid-${l}`
        : `https://rest.opensubtitles.org/search/imdbid-${numId}/sublanguageid-${l}`));
      if (match.type === "series") tasks.push(fetchGestdown(match, sNum, eNum, l));
    });
  }

  const parts = await Promise.all(tasks);
  if (mySeq !== subSeq) return;
  cachedMatchSubs = mergeAndRankExternalSubs(parts, match.type === "series", sNum, eNum);
  renderSubPickList();
}

async function searchKeywordSubtitles() {
  const mySeq = ++subSeq;
  const q = pickerTitleInput.value.trim();
  if (!q) {
    subSection.hidden = false;
    subPickList.innerHTML = "";
    subPickList.appendChild(makeEmptyCell("", "Enter a title above first."));
    return;
  }
  activeMatch = null;
  isKeywordMode = true;
  subFilterInput.value = "";
  subFilterInput.hidden = true;
  matchList.querySelectorAll(".picker-row--selected").forEach((el) => el.classList.remove("picker-row--selected"));
  subSection.hidden = false;
  subSectionLabel.textContent = "Keyword Results";
  subPickList.innerHTML = "";
  subPickList.appendChild(makeEmptyCell("", "Searching OpenSubtitles by keywords…"));
  const wantLangs = getWantedLangs();
  const tasks = allLangsEnabled
    ? [fetchOsRest(`https://rest.opensubtitles.org/search/query-${encodeURIComponent(q)}`)]
    : wantLangs.map((l) => fetchOsRest(`https://rest.opensubtitles.org/search/query-${encodeURIComponent(q)}/sublanguageid-${l}`));
  const parts = await Promise.all(tasks);
  if (mySeq !== subSeq) return;
  cachedMatchSubs = mergeAndRankExternalSubs(parts, false, 0, 0);
  renderSubPickList();
}

async function searchMatches() {
  const mySeq = ++searchSeq;
  const q = pickerTitleInput.value.trim();
  matchList.innerHTML = "";
  subSection.hidden = true;
  if (pickerTab === "external") pickerStatus.textContent = "";
  activeMatch = null;
  isKeywordMode = false;

  if (!q) {
    matchList.appendChild(makeEmptyCell("Enter a Title", "Type a movie or series name above to find subtitles."));
    return;
  }
  const enc = encodeURIComponent(q);
  lastSearchedQuery = q;
  matchList.appendChild(makeEmptyCell("", "Searching IMDb, Cinemeta, and TVMaze…"));

  const sVal = parseInt(pickerSeasonInput.value, 10);
  const eVal = parseInt(pickerEpisodeInput.value, 10);
  const looksSeries = (Number.isFinite(sVal) && sVal > 0) || (Number.isFinite(eVal) && eVal > 0);

  const imdbP = fetch(`https://v3.sg.media-imdb.com/suggestion/x/${enc}.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => ((d && d.d) || []).filter((x) => x && /^tt\d+$/i.test(x.id)).slice(0, 8)
      .map((x) => ({
        id: x.id,
        type: /^(tvseries|tvminiseries|tvepisode)$/i.test(x.qid || "") ? "series" : "movie",
        name: x.l || "", year: x.y ? String(x.y) : "", srcRank: 0
      }))).catch(() => []);

  const cinP = Promise.all(["movie", "series"].map((type) =>
    fetch(`https://v3-cinemeta.strem.io/catalog/${type}/top/search=${enc}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => ((d && d.metas) || []).slice(0, 6).filter((m) => m && m.id)
        .map((m) => ({ id: m.id, type, name: m.name || "", year: m.releaseInfo || "", srcRank: 1 })))
      .catch(() => [])
  )).then((arrs) => [].concat(...arrs));

  const tvP = fetch(`https://api.tvmaze.com/search/shows?q=${enc}`)
    .then((r) => (r.ok ? r.json() : []))
    .then((arr) => (Array.isArray(arr) ? arr : [])
      .map((e) => e && e.show)
      .filter((sh) => sh && sh.externals && /^tt\d+$/i.test(sh.externals.imdb || ""))
      .slice(0, 6)
      .map((sh) => ({ id: sh.externals.imdb, type: "series", name: sh.name || "", year: (sh.premiered || "").slice(0, 4), srcRank: 2 })))
    .catch(() => []);

  const [a, b, c] = await Promise.all([imdbP, cinP, tvP]);
  if (mySeq !== searchSeq) return;
  const seen = new Set();
  const deduped = [];
  for (const item of [].concat(a, b, c)) {
    const k = item.id.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    deduped.push(item);
  }

  if (looksSeries) {
    deduped.sort((x, y) => (x.type === "series" ? 0 : 1) - (y.type === "series" ? 0 : 1) || x.srcRank - y.srcRank);
  }

  matchList.innerHTML = "";
  if (deduped.length === 0) {
    matchList.appendChild(makeEmptyCell("No Matches Found", `No titles matched "${q}". Try Search by Keywords above.`));
    return;
  }
  if (pickerTab === "external") pickerStatus.textContent = `${deduped.length} found`;
  deduped.slice(0, 14).forEach((m) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "list-row";

    const main = document.createElement("div");
    main.className = "picker-row-main";

    const titleEl = document.createElement("div");
    titleEl.className = "picker-row-title";
    titleEl.textContent = m.name;

    const subEl = document.createElement("div");
    subEl.className = "picker-row-sub";
    subEl.textContent = [m.type === "series" ? "Series" : "Movie", m.year].filter(Boolean).join(" · ");

    main.appendChild(titleEl);
    main.appendChild(subEl);
    btn.appendChild(main);
    btn.appendChild(ICONS.chevron());

    btn.addEventListener("click", () => {
      matchList.querySelectorAll(".picker-row--selected").forEach((el) => {
        el.classList.remove("picker-row--selected");
        const icon = el.querySelector("svg");
        if (icon) icon.replaceWith(ICONS.chevron());
      });
      btn.classList.add("picker-row--selected");
      const icon = btn.querySelector("svg");
      if (icon) icon.replaceWith(ICONS.check("row-check"));
      fetchSubsForMatch(m);
    });
    matchList.appendChild(btn);
  });
}

async function renderHistory() {
  const data = await chrome.storage.local.get({ watchHistory: [] });
  const list = Array.isArray(data.watchHistory) ? data.watchHistory : [];
  historyList.innerHTML = "";
  clearHistoryBtn.hidden = list.length === 0;

  if (list.length === 0) {
    historyList.appendChild(makeEmptyCell("No Recent Videos", "Videos you open appear here for quick replay."));
    return;
  }

  list.forEach((h) => {
    const row = document.createElement("div");
    row.className = "list-row";

    const info = document.createElement("div");
    info.className = "picker-row-main";

    const t = document.createElement("div");
    t.className = "picker-row-title";
    t.textContent = h.title || shortHost(h.url);

    const m = document.createElement("div");
    m.className = "picker-row-sub";
    m.textContent = `${shortHost(h.url)} · ${formatAge(h.ts)}`;

    info.appendChild(t);
    info.appendChild(m);

    const histStream = { url: h.url, referer: h.referer || "", origin: h.origin || "" };
    const histOpts = { isPage: h.mode === "page", title: h.title || "" };
    const pb = document.createElement("a");
    pb.href = buildLaunchHref(histStream, histOpts);
    pb.className = "row-tap-btn row-tap-btn--play";
    pb.setAttribute("role", "button");
    pb.setAttribute("aria-label", `Play ${h.title || "video"}`);
    pb.appendChild(ICONS.play());
    pb.addEventListener("click", () => {
      pb.href = buildLaunchHref(histStream, histOpts);
      onSyncLaunchTap(histStream, histOpts);
    });

    row.appendChild(info);
    row.appendChild(pb);
    historyList.appendChild(row);
  });
}

function openPickerView(preferredTab) {
  showView("picker");
  const subs = getNormalizedSiteSubs();
  setPickerTab(preferredTab || (subs.length > 0 ? "site" : "external"));
}

function handleEpisodeChange() {
  if (currentView === "picker") {
    if (pickerTab === "site") renderSiteSubsTab();
    else if (activeMatch && activeMatch.type === "series") fetchSubsForMatch(activeMatch);
  }
}

async function resolveSourceTab() {
  const sp = new URLSearchParams(location.search);
  const rawTabId = parseInt(sp.get("tabId") || "", 10);
  if (Number.isFinite(rawTabId) && rawTabId > 0 && chrome.tabs && chrome.tabs.get) {
    try {
      const t = await chrome.tabs.get(rawTabId);
      if (t) return { tab: t, isTabMode: true };
    } catch {}
  }

  const extPrefix = (chrome.runtime && chrome.runtime.getURL) ? chrome.runtime.getURL("") : "";
  try {
    const activeTabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const first = activeTabs && activeTabs[0] ? activeTabs[0] : null;
    if (first && (!extPrefix || !String(first.url || "").startsWith(extPrefix))) {
      return { tab: first, isTabMode: false };
    }
    const allTabs = await chrome.tabs.query({ currentWindow: true });
    const webTabs = (allTabs || []).filter((t) => t && /^https?:\/\//i.test(t.url || ""));
    webTabs.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
    if (webTabs[0]) return { tab: webTabs[0], isTabMode: true };
    return { tab: first, isTabMode: Boolean(extPrefix && first && String(first.url || "").startsWith(extPrefix)) };
  } catch {
    return { tab: null, isTabMode: false };
  }
}

async function init() {
  const prefs = await chrome.storage.local.get({
    player: "mpvkt",
    launchMode: "bridge",
    sortMode: "best",
    subLang: "dual",
    autoPause: true,
    subdlKey: "",
    wyzieKey: ""
  });
  subLangSel.value = prefs.subLang;
  autoPauseEnabled = Boolean(prefs.autoPause);
  setSwitch(autoPauseSwitch, autoPauseEnabled);
  subdlKeyInput.value = prefs.subdlKey || "";
  wyzieKeyInput.value = prefs.wyzieKey || "";
  setSortUI(prefs.sortMode);
  setLaunchModeUI(prefs.launchMode);
  setPlayerUI(prefs.player);

  const resolved = await resolveSourceTab();
  activeTab = resolved.tab;
  if (backToTabBtn) {
    backToTabBtn.hidden = !(resolved.isTabMode && activeTab && typeof activeTab.id === "number");
  }
  if (!activeTab) return;

  const parsed = parseTabTitle(activeTab.title || "", activeTab.url || "");
  pickerTitleInput.value = parsed.title;
  pickerTitleInput.title = parsed.title;
  if (parsed.season) pickerSeasonInput.value = parsed.season;
  if (parsed.episode) pickerEpisodeInput.value = parsed.episode;

  const key = `tab_${activeTab.id}`;
  const lockKey = `${key}_locked`;
  const data = await chrome.storage.session.get([key, lockKey]);
  tabState = data[key] || { streams: [], subs: [] };
  if (data[lockKey] && data[lockKey].label) {
    setLockedSub(data[lockKey], false);
  } else {
    renderStreams();
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "session" && changes[key]) {
      tabState = changes[key].newValue || { streams: [], subs: [] };
      renderStreams();
    }
  });

  scanDomVideos();
}

// Navigation Listeners
if (backToTabBtn) {
  backToTabBtn.addEventListener("click", async () => {
    if (activeTab && typeof activeTab.id === "number") {
      try { await chrome.tabs.update(activeTab.id, { active: true }); } catch {}
    }
    try {
      const cur = await chrome.tabs.getCurrent();
      if (cur && typeof cur.id === "number") {
        await chrome.tabs.remove(cur.id);
        return;
      }
    } catch {}
    window.close();
  });
}
subsBtn.addEventListener("click", () => openPickerView());
settingsBtn.addEventListener("click", () => showView("settings"));
historyBtn.addEventListener("click", () => {
  showView("history");
  renderHistory();
});
pickerBackBtn.addEventListener("click", () => {
  showView("home");
  renderStreams();
});
historyBackBtn.addEventListener("click", () => showView("home"));
settingsBackBtn.addEventListener("click", () => showView("home"));

tabSiteSubs.addEventListener("click", () => setPickerTab("site"));
tabExternalSubs.addEventListener("click", () => setPickerTab("external"));

siteLangFilter.addEventListener("change", () => {
  siteLangUserChosen = true;
  renderSiteSubsTab();
});
siteSubFilter.addEventListener("input", renderSiteSubsTab);
rescanSubsBtn.addEventListener("click", async () => {
  rescanSubsBtn.textContent = "Scanning…";
  await scanDomVideos();
  renderSiteSubsTab();
  setTimeout(() => { rescanSubsBtn.textContent = "Rescan"; }, 500);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && currentView !== "home") {
    e.preventDefault();
    showView("home");
  }
});

// Picker Title & Season/Episode Synchronization
pickerTitleInput.addEventListener("input", () => {
  pickerTitleInput.title = pickerTitleInput.value;
});
pickerTitleInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    searchMatches();
  }
});
pickerSeasonInput.addEventListener("input", handleEpisodeChange);
pickerSeasonInput.addEventListener("change", handleEpisodeChange);
pickerEpisodeInput.addEventListener("input", handleEpisodeChange);
pickerEpisodeInput.addEventListener("change", handleEpisodeChange);
pickerSearchBtn.addEventListener("click", searchMatches);

// Touch Stepper Buttons
document.querySelectorAll(".stepper-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.stepTarget;
    const step = parseInt(btn.dataset.step, 10) || 1;
    const input = document.getElementById(targetId);
    if (!input) return;
    const max = parseInt(input.max, 10) || 9999;
    const cur = parseInt(input.value, 10);
    const currentVal = Number.isFinite(cur) && cur > 0 ? cur : 0;
    const next = Math.min(max, Math.max(0, currentVal + step));
    input.value = next > 0 ? String(next) : "";
    handleEpisodeChange();
  });
});

// Switches & Settings
autoPauseSwitch.addEventListener("click", () => {
  autoPauseEnabled = !autoPauseEnabled;
  setSwitch(autoPauseSwitch, autoPauseEnabled);
  chrome.storage.local.set({ autoPause: autoPauseEnabled });
});

allLangSwitch.addEventListener("click", () => {
  allLangsEnabled = !allLangsEnabled;
  setSwitch(allLangSwitch, allLangsEnabled);
  if (isKeywordMode) searchKeywordSubtitles();
  else if (activeMatch) fetchSubsForMatch(activeMatch);
  else renderSubPickList();
});

subLangSel.addEventListener("change", () => {
  chrome.storage.local.set({ subLang: subLangSel.value });
  siteLangUserChosen = false;
  renderSiteSubsSummary();
  if (currentView === "picker") {
    if (pickerTab === "site") renderSiteSubsTab();
    else if (isKeywordMode) searchKeywordSubtitles();
    else if (activeMatch) fetchSubsForMatch(activeMatch);
  }
});

subdlKeyInput.addEventListener("input", () => chrome.storage.local.set({ subdlKey: subdlKeyInput.value.trim() }));
wyzieKeyInput.addEventListener("input", () => chrome.storage.local.set({ wyzieKey: wyzieKeyInput.value.trim() }));

// Player, Sort, History & Playback Actions
pMpvKt.addEventListener("click", () => { setPlayerUI("mpvkt"); chrome.storage.local.set({ player: "mpvkt" }); });
pMpvEx.addEventListener("click", () => { setPlayerUI("mpvex"); chrome.storage.local.set({ player: "mpvex" }); });
pMpv.addEventListener("click", () => { setPlayerUI("mpv"); chrome.storage.local.set({ player: "mpv" }); });
pMx.addEventListener("click", () => { setPlayerUI("mx"); chrome.storage.local.set({ player: "mx" }); });
pAny.addEventListener("click", () => { setPlayerUI("any"); chrome.storage.local.set({ player: "any" }); });

sortBestBtn.addEventListener("click", () => { setSortUI("best"); chrome.storage.local.set({ sortMode: "best" }); renderStreams(); });
sortNewBtn.addEventListener("click", () => { setSortUI("newest"); chrome.storage.local.set({ sortMode: "newest" }); renderStreams(); });

clearStreamsBtn.addEventListener("click", () => {
  if (!activeTab) return;
  chrome.runtime.sendMessage({ action: "clearTab", tabId: activeTab.id }, () => {
    tabState = { streams: [], subs: [] };
    domStreams = [];
    probedCache.clear();
    showHiddenClips = false;
    siteLangUserChosen = false;
    renderStreams();
    showStatus("Cleared streams and site subtitles.");
  });
});

clearHistoryBtn.addEventListener("click", async () => {
  await chrome.storage.local.set({ watchHistory: [] });
  renderHistory();
  showStatus("Cleared recent videos.");
});

keywordSubBtn.addEventListener("click", searchKeywordSubtitles);
subFilterInput.addEventListener("input", renderSubPickList);

// Launch Mode & Subtitle Lock Controls
modeBridgeBtn.addEventListener("click", () => {
  setLaunchModeUI("bridge");
  chrome.storage.local.set({ launchMode: "bridge" });
});
modeDirectBtn.addEventListener("click", () => {
  setLaunchModeUI("direct");
  chrome.storage.local.set({ launchMode: "direct" });
});
lockedClear.addEventListener("click", () => {
  setLockedSub(null);
  showStatus("Cleared selected subtitle.");
});

playTopBtn.addEventListener("click", (e) => {
  const top = getTopStream();
  if (!top) {
    e.preventDefault();
    return;
  }
  playTopBtn.href = buildLaunchHref(top);
  onSyncLaunchTap(top);
});

const onPageAnchorClick = (anchor) => (e) => {
  if (!activeTab || !activeTab.url || !/^https?:\/\//i.test(activeTab.url)) {
    e.preventDefault();
    return;
  }
  const pageStream = { url: activeTab.url, referer: "", origin: "" };
  anchor.href = buildLaunchHref(pageStream, { isPage: true });
  onSyncLaunchTap(pageStream, { isPage: true });
};
playPageBtn.addEventListener("click", onPageAnchorClick(playPageBtn));
playPageFooterBtn.addEventListener("click", onPageAnchorClick(playPageFooterBtn));

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && hadLaunchedExternal) {
    hadLaunchedExternal = false;
    try {
      const u = new URL(location.href);
      u.searchParams.set("r", String(Date.now()));
      location.replace(u.toString());
    } catch {}
  }
});

init();
