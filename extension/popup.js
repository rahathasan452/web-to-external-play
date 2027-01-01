// Views & Navigation
const homeView = document.getElementById("homeView");
const pickerView = document.getElementById("pickerView");
const historyView = document.getElementById("historyView");
const settingsView = document.getElementById("settingsView");

const historyBtn = document.getElementById("historyBtn");
const settingsBtn = document.getElementById("settingsBtn");
const pickBtn = document.getElementById("pickBtn");
const pickerBackBtn = document.getElementById("pickerBackBtn");
const historyBackBtn = document.getElementById("historyBackBtn");
const settingsBackBtn = document.getElementById("settingsBackBtn");

// Home Controls
const heroStatus = document.getElementById("heroStatus");
const statusDot = document.getElementById("statusDot");
const heroStatusText = document.getElementById("heroStatusText");
const playTopBtn = document.getElementById("playTopBtn");
const playTopLabel = document.getElementById("playTopLabel");
const queueTopBtn = document.getElementById("queueTopBtn");
const heroPageRow = document.getElementById("heroPageRow");
const playPageBtn = document.getElementById("playPageBtn");
const footerPageRow = document.getElementById("footerPageRow");
const playPageFooterBtn = document.getElementById("playPageFooterBtn");

const btnMpv = document.getElementById("btnMpv");
const btnPot = document.getElementById("btnPot");
const lockedPill = document.getElementById("lockedPill");
const lockedText = document.getElementById("lockedText");
const lockedSendBtn = document.getElementById("lockedSendBtn");
const lockedClear = document.getElementById("lockedClear");
const subLangSel = document.getElementById("subLangSel");
const autoSubSwitch = document.getElementById("autoSubSwitch");
const subEntrySummary = document.getElementById("subEntrySummary");

const streamCountLbl = document.getElementById("streamCountLbl");
const sortGroup = document.getElementById("sortGroup");
const sortBestBtn = document.getElementById("sortBestBtn");
const sortNewBtn = document.getElementById("sortNewBtn");
const clearStreamsBtn = document.getElementById("clearStreamsBtn");
const streamList = document.getElementById("streamList");
const statusLbl = document.getElementById("statusLbl");
const protocolLink = document.getElementById("protocolLink");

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
const siteSubHint = document.getElementById("siteSubHint");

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

// History Controls
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

// Settings Controls
const ytdlMaxSel = document.getElementById("ytdlMaxSel");
const potDirectBtn = document.getElementById("potDirectBtn");
const potHandlerBtn = document.getElementById("potHandlerBtn");
const subdlKeyInput = document.getElementById("subdlKeyInput");
const wyzieKeyInput = document.getElementById("wyzieKeyInput");
const autoPauseSwitch = document.getElementById("autoPauseSwitch");
const reuseMpvSwitch = document.getElementById("reuseMpvSwitch");

// State
let currentView = "home"; // "home" | "picker" | "history" | "settings"
let pickerTab = "site"; // "site" | "external"
let selectedPlayer = "mpv";
let potplayerMode = "direct"; // "direct" (potplayer:// zero-setup) | "handler" (mpvplay:// full)
let sortMode = "best"; // "best" | "newest"
let autoSubEnabled = true;
let autoPauseEnabled = true;
let reuseMpvEnabled = false;
let allLangsEnabled = false;
let showHiddenClips = false;
let activeTab = null;
let tabState = { streams: [], subs: [] };
let domStreams = [];
let locked = null; // { source, imdbId, imdbType, chosenSubUrl, chosenSubName, chosenSubLang, chosenSubSource, chosenSubReferer, label }
let activeMatch = null; // { id, type, name, year }
let isKeywordMode = false;
let cachedMatchSubs = [];
let siteLangUserChosen = false;
let searchSeq = 0;
let subSeq = 0;
let lastSearchedQuery = "";
let statusTimer = null;
const probedCache = new Map();

const YTDLP_HOST_REGEX = /(?:^|\.)(youtube\.com|youtu\.be|twitch\.tv|vimeo\.com|reddit\.com|facebook\.com|fb\.watch|x\.com|twitter\.com|tiktok\.com|dailymotion\.com|instagram\.com|bilibili\.com|kick\.com|rumble\.com|soundcloud\.com)$/i;

// Unified 45+ language normalization table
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
  ["chi", "zh", "Chinese", ["zh", "chi", "zho", "chinese", "zh-cn", "zh-tw", "chs", "cht"]],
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
  copy: () => makeSvg([
    { tag: "rect", attrs: { x: "9", y: "9", width: "11", height: "11", rx: "2" } },
    { tag: "path", attrs: { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" } }
  ]),
  check: (cls) => makeSvg([{ tag: "polyline", attrs: { points: "20 6 9 17 4 12" } }], { className: cls, strokeWidth: "2.2" }),
  queue: () => makeSvg([
    { tag: "line", attrs: { x1: "12", y1: "5", x2: "12", y2: "19" } },
    { tag: "line", attrs: { x1: "5", y1: "12", x2: "19", y2: "12" } }
  ], { strokeWidth: "2.1" }),
  chevron: () => makeSvg([{ tag: "polyline", attrs: { points: "9 6 15 12 9 18" } }], { className: "row-chevron", strokeWidth: "2.1" }),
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
    btn.className = "btn btn--tinted btn--sm empty-action";
    btn.textContent = actionOpts.label;
    btn.addEventListener("click", actionOpts.onClick);
    wrap.appendChild(btn);
  }
  return wrap;
}

function isYtdlpPlatformUrl(url) {
  try {
    const u = new URL(url);
    return YTDLP_HOST_REGEX.test(u.hostname);
  } catch {
    return false;
  }
}

function getWantedLangs() {
  const val = subLangSel.value;
  if (val === "dual") return ["ben", "eng"];
  return [val];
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
    // e.g. /watch/70523/1/1 or /tv/70523/1/1 or /embed/70523/1/1
    const watchM = p.match(/\/(?:watch|tv|series|show|embed)\/([a-z0-9_-]+)\/(\d{1,2})\/(\d{1,4})(?:\/|$)/i);
    if (watchM) {
      const idSeg = watchM[1];
      const sNum = parseInt(watchM[2], 10);
      const eNum = parseInt(watchM[3], 10);
      // Avoid matching calendar dates like /2025/01/15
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
    format: (raw.format || (/\.vtt(\?|$)/i.test(raw.url) ? "vtt" : (/\.ass(\?|$)/i.test(raw.url) ? "ass" : "srt"))).toLowerCase(),
    qualityTag: raw.qualityTag || extractQualityTag(name),
    hi: Boolean(raw.hi),
    active: Boolean(raw.active),
    originType: raw.originType || "network",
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
  else if (s.format === "ass") sc += 3;
  if (s.qualityTag && /web|bluray/i.test(s.qualityTag)) sc += 3;
  if (s.hi) sc -= 2;
  if (detectEpisodeMismatch(s.name, wantS, wantE)) sc -= 80;
  return sc;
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

function encodePayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function sanitizePotToken(val, stripFragment = false) {
  if (!val || typeof val !== "string") return "";
  let s = val.trim().replace(/[\r\n"']/g, "");
  if (stripFragment) s = s.replace(/#.*$/, "");
  else s = s.replace(/#/g, "%23");
  return s.replace(/ /g, "%20");
}

function isDirectPotSubtitleUrl(url) {
  if (!url || typeof url !== "string") return false;
  const u = url.trim();
  if (!/^https?:\/\//i.test(u)) return false;
  if (/\.(zip|gz|rar|7z|m3u8)(\?|#|$)/i.test(u)) return false;
  if (/(yifysubtitles\.ch\/subtitle\/|yts-subs\.com\/subtitles\/|dl\.subdl\.com\/|api\.gestdown\.info\/subtitles\/download\/)/i.test(u)) return false;
  return true;
}

function hasExplicitSubExtension(url) {
  return typeof url === "string" && /\.(srt|vtt|ass|ssa)(\?|#|$)/i.test(url.trim());
}

function buildPotPlayerDirectUri({ url, mode, action, referer, origin, subUrl }) {
  const cleanUrl = sanitizePotToken(url, false);
  if (!cleanUrl) return "";
  const parts = [cleanUrl];
  const isPage = mode === "page";
  if (!isPage) {
    // Space-free User-Agent so PotPlayer's built-in potplayer: parser splits every %20/ switch cleanly
    parts.push("/user_agent=Mozilla/5.0");
    const cleanRef = sanitizePotToken(referer, true);
    if (cleanRef) parts.push(`/referer=${cleanRef}`);
    const cleanOrigin = sanitizePotToken(origin, true);
    if (cleanOrigin) parts.push(`/headers=Origin:${cleanOrigin}`);
  }
  if (isDirectPotSubtitleUrl(subUrl)) {
    const cleanSub = sanitizePotToken(subUrl, false);
    if (cleanSub) parts.push(`/sub=${cleanSub}`);
  }
  if (action === "replace") {
    parts.push("/current");
  } else if (action === "queue") {
    parts.push("/add");
  }
  // Use `potplayer:` (no `//`) so Chromium's WHATWG URL parser never strips `:` from `https://`
  return `potplayer:${parts.join("%20")}`;
}

function setPlayerUI(player) {
  selectedPlayer = player === "potplayer" ? "potplayer" : "mpv";
  btnMpv.setAttribute("aria-pressed", String(selectedPlayer === "mpv"));
  btnPot.setAttribute("aria-pressed", String(selectedPlayer === "potplayer"));
}

function setPotPlayerModeUI(mode) {
  potplayerMode = mode === "handler" ? "handler" : "direct";
  if (potDirectBtn) potDirectBtn.setAttribute("aria-pressed", String(potplayerMode === "direct"));
  if (potHandlerBtn) potHandlerBtn.setAttribute("aria-pressed", String(potplayerMode === "handler"));
}

function setSortUI(mode) {
  sortMode = mode === "newest" ? "newest" : "best";
  sortBestBtn.setAttribute("aria-pressed", String(sortMode === "best"));
  sortNewBtn.setAttribute("aria-pressed", String(sortMode === "newest"));
}

function syncSubLangState() {
  subLangSel.classList.toggle("popup-select--dimmed", !autoSubEnabled && !(locked && locked.imdbId));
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
      if (byLang.has(l)) {
        const info = normalizeLang(l);
        preferredParts.push(`${byLang.get(l)} ${info.langName}`);
      }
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
    if (!hasCached) {
      searchMatches();
    } else {
      const rows = matchList.querySelectorAll("button.list-row").length;
      pickerStatus.textContent = rows > 0 ? `${rows} found` : "";
    }
  }
}

function renderSiteSubsTab() {
  const subs = getNormalizedSiteSubs();
  siteSubList.innerHTML = "";

  if (subs.length === 0) {
    siteControlsBar.hidden = true;
    siteSubHint.hidden = true;
    siteListLabel.textContent = "From This Site";
    pickerStatus.textContent = "0 captured";
    siteSubList.appendChild(makeEmptyCell(
      "No Website Subtitles Yet",
      "Start the video or open its subtitle menu on the page to capture site subtitles automatically, or search external providers.",
      {
        label: "Search External Subtitles",
        onClick: () => setPickerTab("external")
      }
    ));
    return;
  }

  siteControlsBar.hidden = false;
  siteSubHint.hidden = false;

  // Group counts by language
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

  const prevFilterVal = siteLangUserChosen ? siteLangFilter.value : null;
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

  if (prevFilterVal && Array.from(siteLangFilter.options).some((o) => o.value === prevFilterVal)) {
    siteLangFilter.value = prevFilterVal;
  } else {
    // Auto-select preferred language if available, otherwise All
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

  let filtered = selectedLang === "all"
    ? subs
    : subs.filter((s) => (s.lang || "und") === selectedLang);

  if (qFilter) {
    filtered = filtered.filter((s) =>
      `${s.name} ${s.langName} ${s.qualityTag} ${s.format}`.toLowerCase().includes(qFilter)
    );
  }

  filtered.sort((a, b) =>
    scoreSiteSub(b, subLangSel.value, sVal, eVal) - scoreSiteSub(a, subLangSel.value, sVal, eVal) ||
    a.name.localeCompare(b.name)
  );

  const shown = filtered.slice(0, 100);
  siteListLabel.textContent = `From This Site (${filtered.length})`;
  pickerStatus.textContent = `${filtered.length} version${filtered.length === 1 ? "" : "s"}`;

  if (shown.length === 0) {
    siteSubList.appendChild(makeEmptyCell("", `No website subtitles match "${siteSubFilter.value.trim()}".`));
    return;
  }

  shown.forEach((sub) => {
    const isSelected = Boolean(locked && locked.chosenSubUrl && locked.chosenSubUrl === sub.url);
    const mismatch = detectEpisodeMismatch(sub.name, sVal, eVal);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `list-row${isSelected ? " picker-row--selected" : ""}`;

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

    if (sub.langName && sub.langName !== "Unknown") {
      addBadge(sub.langName, "sub-badge--lang");
    }
    if (sub.qualityTag) addBadge(sub.qualityTag);
    if (sub.format) addBadge(sub.format.toUpperCase());
    if (sub.hi) addBadge("HI");
    if (sub.active) addBadge("Active", "sub-badge--active");
    if (mismatch) addBadge(mismatch, "sub-badge--warn");

    main.appendChild(titleEl);
    main.appendChild(metaRow);
    btn.appendChild(main);
    btn.appendChild(isSelected ? ICONS.check("row-check") : ICONS.chevron());

    btn.addEventListener("click", () => {
      const langTag = sub.lang2 ? `[${sub.lang2.toUpperCase()}] ` : "";
      const ref = sub.referer || (activeTab && activeTab.url ? activeTab.url : "");
      const lockInfo = {
        source: "site",
        imdbId: "",
        imdbType: "movie",
        chosenSubUrl: sub.url,
        chosenSubName: sub.name,
        chosenSubLang: sub.lang !== "und" ? sub.lang : "",
        chosenSubSource: "Site",
        chosenSubReferer: ref,
        label: `${langTag}${sub.name} · Site`
      };
      setLocked(lockInfo);
      const sent = injectSubtitleLive({
        chosenSubUrl: lockInfo.chosenSubUrl,
        chosenSubName: lockInfo.chosenSubName,
        chosenSubLang: lockInfo.chosenSubLang,
        chosenSubSource: "Site",
        chosenSubReferer: lockInfo.chosenSubReferer,
        imdbId: "",
        autoSub: false,
        subLabel: `${langTag}${sub.name} [Site]`
      });
      const pLabel = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
      showView("home");
      showStatus((sent && sent.status) || `Sent "${sub.name}" to ${pLabel} (if running).`);
    });

    siteSubList.appendChild(btn);
  });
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

async function launchStream(stream, opts = {}) {
  await pauseBrowserTabMedia();

  const isPageMode = opts.mode === "page";
  const action = opts.action || (reuseMpvEnabled ? "replace" : "new");
  const referer = isPageMode ? "" : (stream.referer || (activeTab && activeTab.url ? activeTab.url : ""));
  let origin = isPageMode ? "" : (stream.origin || "");
  if (!isPageMode && !origin && referer) {
    try { origin = new URL(referer).origin; } catch {}
  }

  const sVal = parseInt(pickerSeasonInput.value, 10);
  const eVal = parseInt(pickerEpisodeInput.value, 10);
  const subdlKey = subdlKeyInput.value.trim();
  const wyzieKey = wyzieKeyInput.value.trim();
  const ytdlMaxHeight = parseInt(ytdlMaxSel.value, 10) || 1080;
  const titleVal = (opts.title !== undefined ? opts.title : pickerTitleInput.value).trim();

  const hasExplicitPick = Boolean(locked && locked.chosenSubUrl);
  const bestSite = (!isPageMode && !hasExplicitPick) ? pickBestSiteSub() : null;

  const payload = {
    url: stream.url,
    mode: isPageMode ? "page" : "stream",
    action,
    ytdlMaxHeight,
    referer,
    origin,
    title: titleVal,
    season: Number.isFinite(sVal) && sVal > 0 ? sVal : 0,
    episode: Number.isFinite(eVal) && eVal > 0 ? eVal : 0,
    subUrl: bestSite ? bestSite.url : "",
    subName: bestSite ? bestSite.name : "",
    siteSubLang: bestSite && bestSite.lang && bestSite.lang !== "und" ? bestSite.lang : "",
    siteSubReferer: bestSite && bestSite.referer ? bestSite.referer : "",
    subLang: subLangSel.value,
    autoSub: hasExplicitPick ? false : autoSubEnabled,
    player: selectedPlayer
  };

  if (!hasExplicitPick) {
    if (subdlKey) payload.subdlKey = subdlKey;
    if (wyzieKey) payload.wyzieKey = wyzieKey;
  }

  if (locked) {
    if (locked.imdbId) {
      payload.imdbId = locked.imdbId;
      payload.imdbType = locked.imdbType || "movie";
    }
    if (locked.chosenSubUrl) {
      payload.chosenSubUrl = locked.chosenSubUrl;
      if (locked.chosenSubName) payload.chosenSubName = locked.chosenSubName;
      if (locked.chosenSubLang) payload.chosenSubLang = locked.chosenSubLang;
      if (locked.chosenSubSource) payload.chosenSubSource = locked.chosenSubSource;
      if (locked.chosenSubReferer) payload.chosenSubReferer = locked.chosenSubReferer;
    }
  }

  saveHistoryEntry({ url: stream.url, mode: payload.mode, referer, origin, title: titleVal || stream.url });

  // Zero-setup Direct PotPlayer launch via PotPlayer's built-in potplayer:// protocol
  if (selectedPlayer === "potplayer" && potplayerMode === "direct") {
    const directSub = (locked && locked.chosenSubUrl) || (bestSite ? bestSite.url : "");
    const hasDirectSub = isDirectPotSubtitleUrl(directSub);
    const potUri = buildPotPlayerDirectUri({
      url: stream.url,
      mode: payload.mode,
      action,
      referer,
      origin,
      subUrl: hasDirectSub ? directSub : ""
    });
    if (!potUri) {
      showStatus("Unable to build PotPlayer URI.");
      return;
    }
    protocolLink.href = potUri;
    protocolLink.click();

    if (directSub && !hasDirectSub) {
      showStatus("Opening PotPlayer directly (archive .zip/.gz subs require Handler mode in Settings)…");
    } else if (hasDirectSub) {
      showStatus("Opening PotPlayer directly with subtitle…");
    } else {
      showStatus("Opening PotPlayer directly…");
    }
    return;
  }

  const b64 = encodePayload(payload);
  const uri = `mpvplay://open?d=${b64}`;

  protocolLink.href = uri;
  protocolLink.click();

  const label = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
  if (action === "queue") {
    showStatus(`Queued in ${label}.`);
  } else {
    showStatus(isPageMode
      ? `Launching ${label} via yt-dlp (max ${ytdlMaxHeight}p)… (First time? Run Install_Handler.bat)`
      : `Launching ${label}${payload.autoSub || payload.chosenSubUrl || payload.subUrl ? " with subtitles" : ""}… (First time? Run Install_Handler.bat)`);
  }
}

function injectSubtitleLive(opts = {}) {
  const sVal = parseInt(pickerSeasonInput.value, 10);
  const eVal = parseInt(pickerEpisodeInput.value, 10);
  const subdlKey = subdlKeyInput.value.trim();
  const wyzieKey = wyzieKeyInput.value.trim();
  const titleVal = pickerTitleInput.value.trim();
  const useChosen = opts.chosenSubUrl !== undefined ? opts.chosenSubUrl : (locked ? locked.chosenSubUrl : "");
  const useChosenName = opts.chosenSubName !== undefined ? opts.chosenSubName : (locked ? locked.chosenSubName : "");
  const useChosenLang = opts.chosenSubLang !== undefined ? opts.chosenSubLang : (locked ? locked.chosenSubLang : "");
  const useChosenSource = opts.chosenSubSource !== undefined ? opts.chosenSubSource : (locked ? locked.chosenSubSource : "");
  const useChosenReferer = opts.chosenSubReferer !== undefined ? opts.chosenSubReferer : (locked ? locked.chosenSubReferer : "");
  const useImdbId = opts.imdbId !== undefined ? opts.imdbId : (locked ? locked.imdbId : "");
  const useImdbType = opts.imdbType !== undefined ? opts.imdbType : (locked ? locked.imdbType : "movie");
  const useSiteSub = opts.subUrl || "";
  const top = getTopStream();
  const referer = opts.referer || useChosenReferer || (top && top.referer) || (activeTab && activeTab.url ? activeTab.url : "");

  // In PotPlayer Direct mode (no Windows Handler), only send direct .srt/.vtt/.ass URLs live via potplayer://
  if (selectedPlayer === "potplayer" && potplayerMode === "direct") {
    const subCandidate = useChosen || useSiteSub;
    if (subCandidate && isDirectPotSubtitleUrl(subCandidate) && hasExplicitSubExtension(subCandidate)) {
      const cleanSub = sanitizePotToken(subCandidate, false);
      protocolLink.href = `potplayer:${cleanSub}%20/current`;
      protocolLink.click();
      return { ok: true, status: `Sent "${useChosenName || "subtitle"}" directly to PotPlayer (if running).` };
    }
    if (subCandidate && isDirectPotSubtitleUrl(subCandidate)) {
      return { ok: false, status: `Locked "${useChosenName || "subtitle"}" for next Play in PotPlayer (Handler mode enables live swap).` };
    }
    if (subCandidate) {
      return { ok: false, status: "Locked subtitle — .zip/.gz subtitles need Handler mode in Settings (or pick a direct Site/OpenSubtitles track)." };
    }
    return { ok: false, status: "Locked title match — auto-fetch needs PotPlayer Handler mode (or pick a specific subtitle)." };
  }

  const payload = {
    action: "inject-sub",
    player: selectedPlayer,
    title: titleVal,
    season: Number.isFinite(sVal) && sVal > 0 ? sVal : 0,
    episode: Number.isFinite(eVal) && eVal > 0 ? eVal : 0,
    subLang: subLangSel.value,
    autoSub: opts.autoSub !== undefined ? Boolean(opts.autoSub) : Boolean(!useChosen && !useSiteSub && (useImdbId || autoSubEnabled)),
    referer,
    subUrl: useSiteSub,
    subName: opts.subName || "",
    siteSubLang: opts.siteSubLang || "",
    subLabel: opts.subLabel || (locked ? locked.label : "")
  };

  if (useImdbId) {
    payload.imdbId = useImdbId;
    payload.imdbType = useImdbType || "movie";
  }
  if (useChosen) {
    payload.chosenSubUrl = useChosen;
    if (useChosenName) payload.chosenSubName = useChosenName;
    if (useChosenLang) payload.chosenSubLang = useChosenLang;
    if (useChosenSource) payload.chosenSubSource = useChosenSource;
    if (useChosenReferer) payload.chosenSubReferer = useChosenReferer;
  }
  if (!useChosen && !useSiteSub) {
    if (subdlKey) payload.subdlKey = subdlKey;
    if (wyzieKey) payload.wyzieKey = wyzieKey;
  }

  const b64 = encodePayload(payload);
  protocolLink.href = `mpvplay://open?d=${b64}`;
  protocolLink.click();
  return { ok: true, status: "" };
}

async function saveHistoryEntry(entry) {
  if (!entry || !entry.url) return;
  try {
    const data = await chrome.storage.local.get({ watchHistory: [] });
    const list = Array.isArray(data.watchHistory) ? data.watchHistory : [];
    const filtered = list.filter((item) => item && item.url !== entry.url);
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

async function renderHistory() {
  const data = await chrome.storage.local.get({ watchHistory: [] });
  const list = Array.isArray(data.watchHistory) ? data.watchHistory : [];
  historyList.innerHTML = "";
  clearHistoryBtn.hidden = list.length === 0;

  if (list.length === 0) {
    historyList.appendChild(makeEmptyCell("No Recent Videos", "Videos you launch appear here for quick replay."));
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
    t.title = h.url;

    const m = document.createElement("div");
    m.className = "picker-row-sub";
    const modeTag = h.mode === "page" ? "yt-dlp" : "Stream";
    m.textContent = `${modeTag} · ${formatAge(h.ts)}`;

    info.appendChild(t);
    info.appendChild(m);

    const pBtn = document.createElement("button");
    pBtn.type = "button";
    pBtn.className = "row-icon-btn row-icon-btn--play";
    pBtn.title = "Play again";
    pBtn.setAttribute("aria-label", `Play ${h.title || "video"}`);
    pBtn.appendChild(ICONS.play());
    pBtn.addEventListener("click", () => {
      showView("home");
      launchStream(
        { url: h.url, referer: h.referer || "", origin: h.origin || "" },
        { mode: h.mode || "stream", title: h.title || "" }
      );
    });

    row.appendChild(info);
    row.appendChild(pBtn);
    historyList.appendChild(row);
  });
}

function launchCurrentPage() {
  if (!activeTab || !activeTab.url || !/^https?:\/\//i.test(activeTab.url)) {
    showStatus("No web page URL available to launch.");
    return;
  }
  launchStream({ url: activeTab.url, referer: "", origin: "" }, { mode: "page" });
}

function shortHost(url) {
  try {
    const u = new URL(url);
    const p = u.pathname.length > 28 ? u.pathname.slice(0, 28) + "…" : u.pathname;
    return u.hostname + (p === "/" ? "" : p);
  } catch {
    return (url || "").slice(0, 42);
  }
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
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  return `${Math.floor(min / 60)}h ago`;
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
  if (maxHeight > 0 && maxHeight <= 240) {
    tier = "low";
  } else if (isRealMaster && (maxHeight >= 720 || heights.length >= 2 || maxHeight === 0)) {
    tier = "best";
  } else if (hasVideoAndAudio && (maxHeight >= 1080 || (isDirectVideo && s.sizeBytes >= 50 * 1024 * 1024))) {
    tier = "best";
  } else if (maxHeight >= 720 || displayKind === "MASTER" || rawKind === "DASH" || (isDirectVideo && s.sizeBytes >= 10 * 1024 * 1024)) {
    tier = "good";
  } else if ((maxHeight > 0 && maxHeight <= 480) || isMediaPlaylist || displayKind === "HLS") {
    tier = "mid";
  } else {
    tier = "good";
  }

  let pillText = displayKind;
  if (heights.length > 0) {
    pillText = `${displayKind} ${heights.slice(0, 3).map((h) => `${h}p`).join("/")}`;
  } else if (s.quality && !displayKind.includes(s.quality)) {
    pillText = `${displayKind} ${s.quality}`;
  }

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

  const label = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
  const onYtdlpSite = Boolean(activeTab && activeTab.url && isYtdlpPlatformUrl(activeTab.url));
  const hasHttpTab = Boolean(activeTab && activeTab.url && /^https?:\/\//i.test(activeTab.url));
  playPageBtn.disabled = !hasHttpTab;
  playPageFooterBtn.disabled = !hasHttpTab;

  if (all.length === 0) {
    if (onYtdlpSite) {
      setHeroState("platform", "Supported Platform · yt-dlp");
      playTopBtn.disabled = false;
      queueTopBtn.hidden = selectedPlayer !== "mpv";
      queueTopBtn.disabled = selectedPlayer !== "mpv";
      playTopLabel.textContent = `Play Page in ${label}`;
      heroPageRow.hidden = true;
      footerPageRow.hidden = true;
      streamList.innerHTML = "";
      streamList.appendChild(makeEmptyCell(
        "Ready via yt-dlp",
        `Choose Play Page in ${label} above to stream directly from this platform.`
      ));
    } else {
      setHeroState("", "Waiting for Video");
      playTopBtn.disabled = true;
      queueTopBtn.hidden = true;
      queueTopBtn.disabled = true;
      playTopLabel.textContent = "Waiting for Video…";
      heroPageRow.hidden = !hasHttpTab;
      footerPageRow.hidden = true;
      streamList.innerHTML = "";
      streamList.appendChild(makeEmptyCell(
        "No Streams Detected",
        "Start playing the video on this page to capture it automatically, or use Play Page URL above."
      ));
    }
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

  playTopBtn.disabled = false;
  queueTopBtn.hidden = selectedPlayer !== "mpv";
  queueTopBtn.disabled = selectedPlayer !== "mpv";
  playTopLabel.textContent = `Play in ${label}`;
  heroPageRow.hidden = true;
  footerPageRow.hidden = !hasHttpTab;

  streamList.innerHTML = "";
  visible.forEach((s) => {
    const rank = analyzeStream(s);
    const isBestStream = Boolean(top && s.url === top.url && !rank.isEncrypted && !rank.isAudioOnly && !s.isJunk);
    const displayTier = isBestStream && rank.tier === "good" ? "best" : rank.tier;

    const row = document.createElement("div");
    row.className = `list-row stream-row stream-row--${displayTier}`;

    const info = document.createElement("div");
    info.className = "stream-info";

    const primary = document.createElement("div");
    primary.className = "stream-primary";

    const urlDiv = document.createElement("div");
    urlDiv.className = "stream-url";
    urlDiv.title = s.url;
    urlDiv.textContent = shortHost(s.url);
    primary.appendChild(urlDiv);

    const meta = document.createElement("div");
    meta.className = "stream-meta";

    const tierPill = document.createElement("span");
    tierPill.className = `tier-pill tier-pill--${displayTier}`;
    if (rank.isEncrypted) {
      tierPill.title = "Playlist is encrypted by the host — try another server or watch in browser";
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

    info.appendChild(primary);
    info.appendChild(meta);

    const refParts = [];
    if (s.referer) {
      let refHost = s.referer;
      try { refHost = new URL(s.referer).hostname; } catch {}
      const refSpan = document.createElement("span");
      refSpan.textContent = refHost;
      refSpan.title = `Referer: ${s.referer}`;
      refParts.push(refSpan);
    }
    if (s.ts && (Date.now() - s.ts) < 45000) {
      const newSpan = document.createElement("span");
      newSpan.className = "meta-new";
      newSpan.textContent = "New";
      refParts.push(newSpan);
    } else if (s.ts) {
      const ageSpan = document.createElement("span");
      ageSpan.textContent = formatAge(s.ts);
      refParts.push(ageSpan);
    }
    if (refParts.length > 0) {
      const refLine = document.createElement("div");
      refLine.className = "stream-ref-line";
      refParts.forEach((node, i) => {
        if (i > 0) refLine.appendChild(document.createTextNode(" · "));
        refLine.appendChild(node);
      });
      info.appendChild(refLine);
    }

    const actions = document.createElement("div");
    actions.className = "stream-actions";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "row-icon-btn";
    copyBtn.title = "Copy stream URL";
    copyBtn.setAttribute("aria-label", `Copy URL for ${shortHost(s.url)}`);
    copyBtn.appendChild(ICONS.copy());
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(s.url);
        copyBtn.innerHTML = "";
        copyBtn.appendChild(ICONS.check());
        copyBtn.classList.add("row-icon-btn--copied");
        showStatus("Copied stream URL.");
        setTimeout(() => {
          copyBtn.innerHTML = "";
          copyBtn.appendChild(ICONS.copy());
          copyBtn.classList.remove("row-icon-btn--copied");
        }, 1200);
      } catch {
        showStatus("Unable to copy URL.");
      }
    });

    const qBtn = document.createElement("button");
    qBtn.type = "button";
    qBtn.className = "row-icon-btn";
    qBtn.title = "Queue in open mpv window";
    qBtn.setAttribute("aria-label", `Queue ${shortHost(s.url)} in mpv`);
    qBtn.hidden = selectedPlayer !== "mpv";
    qBtn.disabled = selectedPlayer !== "mpv";
    qBtn.appendChild(ICONS.queue());
    qBtn.addEventListener("click", () => launchStream(s, { action: "queue" }));

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "row-icon-btn row-icon-btn--play";
    playBtn.title = `Play in ${label}`;
    playBtn.setAttribute("aria-label", `Play ${shortHost(s.url)} in ${label}`);
    playBtn.appendChild(ICONS.play());
    playBtn.addEventListener("click", () => launchStream(s));

    actions.appendChild(copyBtn);
    actions.appendChild(qBtn);
    actions.appendChild(playBtn);

    row.appendChild(info);
    row.appendChild(actions);
    streamList.appendChild(row);
  });

  if (mainStreams.length > 0 && hiddenStreams.length > 0) {
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "list-row disclosure-row";
    toggleBtn.textContent = showHiddenClips
      ? `Hide Audio & Short Clips (${hiddenStreams.length})`
      : `Show Audio & Short Clips (${hiddenStreams.length})`;
    toggleBtn.addEventListener("click", () => {
      showHiddenClips = !showHiddenClips;
      renderStreams();
    });
    streamList.appendChild(toggleBtn);
  }

  visible
    .filter((s) => !s.isAudio && !s.isJunk && /\.m3u8/i.test(s.url))
    .slice(0, 8)
    .forEach((s) => probeMasterPlaylist(s));
}

function extractHlsSubtitlesFromText(text, baseUrl, referer) {
  const out = [];
  if (!text || !text.includes("#EXT-X-MEDIA")) return out;
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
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
    const heightsSet = new Set();
    for (const m of text.matchAll(/RESOLUTION=\d+x(\d+)/gi)) {
      const h = parseInt(m[1], 10);
      if (Number.isFinite(h) && h > 0) heightsSet.add(h);
    }
    const heights = Array.from(heightsSet).sort((a, b) => b - a);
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
        if (!item.url || seen.has(item.url)) continue;
        if (/googlevideo\.com\/videoplayback/i.test(item.url)) continue;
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

function setLocked(info, persist = true) {
  locked = info;
  if (locked && locked.label) {
    lockedText.textContent = locked.label;
    lockedText.title = locked.label;
    lockedPill.hidden = false;
  } else {
    lockedText.textContent = "";
    lockedText.title = "";
    lockedPill.hidden = true;
  }
  syncSubLangState();
  if (persist && activeTab && activeTab.id) {
    const lockKey = `tab_${activeTab.id}_locked`;
    if (locked && locked.label) {
      chrome.storage.session.set({ [lockKey]: locked }).catch(() => {});
    } else {
      chrome.storage.session.remove(lockKey).catch(() => {});
    }
  }
}

function clearLocked() {
  setLocked(null);
}

// ==================== EXTERNAL SUBTITLE ENGINE ====================
function renderSubPickList() {
  subPickList.innerHTML = "";
  if (!activeMatch && !isKeywordMode) return;

  const sVal = parseInt(pickerSeasonInput.value, 10) || 0;
  const eVal = parseInt(pickerEpisodeInput.value, 10) || 0;

  if (activeMatch && !isKeywordMode) {
    const autoBtn = document.createElement("button");
    autoBtn.type = "button";
    autoBtn.className = "list-row picker-row--auto";

    const main = document.createElement("div");
    main.className = "picker-row-main";
    const modeNote = subLangSel.value === "dual" ? "BN + EN" : subLangSel.value.toUpperCase();

    const t = document.createElement("div");
    t.className = "picker-row-title";
    t.textContent = `Auto-Select Best (${modeNote})`;

    const s = document.createElement("div");
    s.className = "picker-row-sub";
    s.textContent = "Loads best match automatically; press J in mpv to cycle";

    main.appendChild(t);
    main.appendChild(s);
    autoBtn.appendChild(main);
    autoBtn.appendChild(ICONS.chevron());

    autoBtn.addEventListener("click", () => {
      const yr = activeMatch.year ? ` (${activeMatch.year})` : "";
      if (!autoSubEnabled) {
        autoSubEnabled = true;
        setSwitch(autoSubSwitch, true);
        chrome.storage.local.set({ autoSub: true });
      }
      const lockInfo = {
        source: "external",
        imdbId: activeMatch.id,
        imdbType: activeMatch.type,
        chosenSubUrl: "",
        chosenSubName: "",
        chosenSubLang: "",
        chosenSubSource: "",
        chosenSubReferer: "",
        label: `${activeMatch.name}${yr} · Auto ${modeNote}`
      };
      setLocked(lockInfo);
      const sent = injectSubtitleLive({
        imdbId: lockInfo.imdbId,
        imdbType: lockInfo.imdbType,
        chosenSubUrl: "",
        autoSub: true,
        subLabel: lockInfo.label
      });
      const pLabel = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
      showView("home");
      showStatus((sent && sent.status) || `Locked & sent to ${pLabel} (if running).`);
    });
    subPickList.appendChild(autoBtn);
  }

  const wanted = getWantedLangs();
  const wanted2 = wanted.map((l) => LANG2_MAP[l] || l);
  let filtered = allLangsEnabled
    ? cachedMatchSubs
    : cachedMatchSubs.filter((s) => wanted.includes(s.lang) || (s.lang2 && wanted2.includes(s.lang2)));

  subFilterInput.hidden = !(filtered.length > 5 || subFilterInput.value.trim());
  const qFilter = subFilterInput.value.trim().toLowerCase();
  if (qFilter) {
    filtered = filtered.filter((s) => `${s.source} ${s.lang} ${s.langName} ${s.name} ${s.qualityTag || ""}`.toLowerCase().includes(qFilter));
  }

  const shown = filtered.slice(0, 60);
  if (shown.length === 0) {
    subSectionLabel.textContent = "External Subtitles (0)";
    const msg = qFilter
      ? `No subtitles match "${subFilterInput.value.trim()}".`
      : (cachedMatchSubs.length > 0
        ? `No ${wanted.join("/")} subtitles (${cachedMatchSubs.length} in other languages). Turn on All Languages.`
        : "No external subtitles found across providers.");
    subPickList.appendChild(makeEmptyCell("", msg));
    return;
  }

  subSectionLabel.textContent = `External Subtitles (${shown.length})`;

  shown.forEach((sub) => {
    const isSelected = Boolean(locked && locked.chosenSubUrl && locked.chosenSubUrl === sub.url);
    const mismatch = activeMatch && activeMatch.type === "series"
      ? detectEpisodeMismatch(sub.name, sVal, eVal)
      : null;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `list-row${isSelected ? " picker-row--selected" : ""}`;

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
    if (sub.downloads > 0) {
      const dl = document.createElement("span");
      dl.textContent = `${sub.downloads.toLocaleString()} dl`;
      metaRow.appendChild(dl);
    }

    main.appendChild(titleEl);
    main.appendChild(metaRow);
    btn.appendChild(main);
    btn.appendChild(isSelected ? ICONS.check("row-check") : ICONS.chevron());

    btn.addEventListener("click", () => {
      const langTag = sub.lang2 ? `[${sub.lang2.toUpperCase()}] ` : "";
      const lockInfo = {
        source: "external",
        imdbId: activeMatch ? activeMatch.id : "",
        imdbType: activeMatch ? activeMatch.type : "movie",
        chosenSubUrl: sub.url,
        chosenSubName: sub.name,
        chosenSubLang: sub.lang !== "und" ? sub.lang : "",
        chosenSubSource: sub.source,
        chosenSubReferer: "",
        label: `${langTag}${sub.name} · ${sub.source}`
      };
      setLocked(lockInfo);
      const sent = injectSubtitleLive({
        imdbId: lockInfo.imdbId,
        imdbType: lockInfo.imdbType,
        chosenSubUrl: lockInfo.chosenSubUrl,
        chosenSubName: lockInfo.chosenSubName,
        chosenSubLang: lockInfo.chosenSubLang,
        chosenSubSource: lockInfo.chosenSubSource,
        chosenSubReferer: "",
        autoSub: false,
        subLabel: `${langTag}${sub.name} [${sub.source}]`
      });
      const pLabel = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
      showView("home");
      showStatus((sent && sent.status) || `Sent "${sub.name}" to ${pLabel} (if running).`);
    });
    subPickList.appendChild(btn);
  });
}

async function fetchOsRest(url) {
  try {
    const resp = await fetch(url, { headers: { "X-User-Agent": "TemporaryUserAgent" } });
    if (!resp.ok) return [];
    const arr = await resp.json();
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((s) => s && s.SubDownloadLink)
      .sort((a, b) => (parseInt(b.SubDownloadsCnt, 10) || 0) - (parseInt(a.SubDownloadsCnt, 10) || 0))
      .map((s) => {
        const langInfo = normalizeLang(s.SubLanguageID || s.ISO639 || "");
        const rawName = s.SubFileName || s.MovieReleaseName || `Subtitle ${s.IDSubtitleFile}`;
        const name = cleanSubDisplayName(rawName) || rawName;
        const fileId = s.IDSubtitleFile ? String(s.IDSubtitleFile) : "";
        return {
          source: "OpenSubtitles",
          lang: langInfo.lang,
          lang2: langInfo.lang2,
          langName: langInfo.langName,
          name,
          qualityTag: extractQualityTag(name),
          hi: s.SubHearingImpaired === "1" || s.SubHearingImpaired === 1,
          downloads: parseInt(s.SubDownloadsCnt, 10) || 0,
          url: s.SubDownloadLink,
          dedupeKey: fileId ? `os:${fileId}` : s.SubDownloadLink,
          priority: 2
        };
      });
  } catch {
    return [];
  }
}

async function fetchOsV3(match, sNum, eNum) {
  try {
    const url = match.type === "series"
      ? `https://opensubtitles-v3.strem.io/subtitles/series/${match.id}:${sNum}:${eNum}.json`
      : `https://opensubtitles-v3.strem.io/subtitles/movie/${match.id}.json`;
    const resp = await fetch(url);
    if (!resp.ok) return [];
    const data = await resp.json();
    const list = Array.isArray(data.subtitles) ? data.subtitles : [];
    return list
      .filter((s) => s && s.url)
      .map((s) => {
        const langInfo = normalizeLang(s.lang || "");
        const rawName = s.subtitleFileName || s.movieReleaseName || `${match.name} (${s.releaseFormat || "OpenSubtitles"})`;
        const name = cleanSubDisplayName(rawName) || rawName;
        const idM = String(s.url).match(/\/file\/(\d+)/);
        const fileId = idM ? idM[1] : "";
        const qTag = extractQualityTag(name) || (s.releaseFormat ? String(s.releaseFormat) : "");
        return {
          source: "OpenSubtitles",
          lang: langInfo.lang,
          lang2: langInfo.lang2,
          langName: langInfo.langName,
          name,
          qualityTag: qTag,
          hi: /\b(sdh|hi|cc)\b/i.test(rawName),
          downloads: 0,
          url: s.url,
          dedupeKey: fileId ? `os:${fileId}` : s.url,
          priority: 2
        };
      });
  } catch {
    return [];
  }
}

async function fetchYifyYtsPage(sourceName, pageUrl, zipPrefix, wantLangs, includeAll) {
  try {
    const resp = await fetch(pageUrl);
    if (!resp.ok) return [];
    const html = await resp.text();
    const rowMatches = html.match(/<tr[^>]*data-id="\d+"[^>]*>[\s\S]*?<\/tr>/g) || [];
    const results = [];

    for (const row of rowMatches) {
      const langMatch = row.match(/sub-lang">\s*([^<]+?)\s*</i);
      const hrefMatch = row.match(/href="\/subtitles\/([^"]+)"/i);
      if (!langMatch || !hrefMatch) continue;

      const langInfo = normalizeLang(langMatch[1]);
      if (!includeAll && !wantLangs.includes(langInfo.lang)) continue;

      const slug = hrefMatch[1];
      const ratingMatch = row.match(/rating-cell[^>]*>\s*<span[^>]*>\s*(-?\d+)\s*</i);
      const rating = ratingMatch ? parseInt(ratingMatch[1], 10) : 0;
      const relMatch = row.match(/<a[^>]*href="\/subtitles\/[^"]+"[^>]*>([\s\S]*?)<\/a>/i);
      const rawName = relMatch ? relMatch[1].replace(/<[^>]+>/g, " ").replace(/^\s*subtitle\s*/i, "").replace(/\s+/g, " ").trim() : slug;
      const name = cleanSubDisplayName(rawName) || slug;

      results.push({
        source: sourceName,
        lang: langInfo.lang,
        lang2: langInfo.lang2,
        langName: langInfo.langName,
        name,
        qualityTag: extractQualityTag(name),
        hi: /\b(sdh|hi|cc)\b/i.test(rawName),
        downloads: rating,
        url: `${zipPrefix}${slug}.zip`,
        dedupeKey: `${sourceName}:${slug}`,
        priority: 1
      });
    }

    results.sort((a, b) => b.downloads - a.downloads);
    return results.slice(0, 25);
  } catch {
    return [];
  }
}

async function fetchYifyAndYts(imdbId, wantLangs, includeAll) {
  const yify = await fetchYifyYtsPage(
    "YIFY",
    `https://yifysubtitles.ch/movie-imdb/${imdbId}`,
    "https://yifysubtitles.ch/subtitle/",
    wantLangs,
    includeAll
  );
  if (yify.length > 0) return yify;
  return await fetchYifyYtsPage(
    "YTS",
    `https://yts-subs.com/movie-imdb/${imdbId}`,
    "https://subtitles.yts-subs.com/subtitles/",
    wantLangs,
    includeAll
  );
}

async function fetchSubdl(apiKey, match, sNum, eNum, wantLangs, includeAll) {
  if (!apiKey) return [];
  try {
    const subdlType = match.type === "series" ? "tv" : "movie";
    let qs = `api_key=${encodeURIComponent(apiKey)}&imdb_id=${encodeURIComponent(match.id)}&type=${subdlType}`;
    if (!includeAll && wantLangs.length > 0) {
      const langs2 = wantLangs.map((l) => (LANG2_MAP[l] || "en").toUpperCase()).join(",");
      qs += `&languages=${encodeURIComponent(langs2)}`;
    }
    if (subdlType === "tv") {
      qs += `&season_number=${sNum}&episode_number=${eNum}`;
    }
    const resp = await fetch(`https://api.subdl.com/api/v1/subtitles?${qs}`);
    if (!resp.ok) return [];
    const data = await resp.json();
    const list = data && Array.isArray(data.subtitles) ? data.subtitles : [];
    return list
      .filter((s) => s && s.url)
      .slice(0, 25)
      .map((s) => {
        const langInfo = normalizeLang(s.language || s.lang || "en");
        const dlUrl = /^https?:\/\//i.test(s.url) ? s.url : `https://dl.subdl.com${s.url}`;
        const name = cleanSubDisplayName(s.release_name || s.name || "SubDL subtitle");
        return {
          source: "SubDL",
          lang: langInfo.lang,
          lang2: langInfo.lang2,
          langName: langInfo.langName,
          name,
          qualityTag: extractQualityTag(name),
          hi: Boolean(s.hi),
          downloads: 0,
          url: dlUrl,
          dedupeKey: dlUrl,
          priority: 0
        };
      });
  } catch {
    return [];
  }
}

async function fetchWyzie(apiKey, match, sNum, eNum, wantLangs, includeAll) {
  if (!apiKey) return [];
  try {
    let qs = `id=${encodeURIComponent(match.id)}&key=${encodeURIComponent(apiKey)}`;
    if (match.type === "series") {
      qs += `&season=${sNum}&episode=${eNum}`;
    }
    if (!includeAll && wantLangs.length === 1) {
      const l2 = LANG2_MAP[wantLangs[0]] || "en";
      qs += `&language=${encodeURIComponent(l2)}`;
    }
    const resp = await fetch(`https://sub.wyzie.ru/search?${qs}`);
    if (!resp.ok) return [];
    const list = await resp.json();
    if (!Array.isArray(list)) return [];
    return list
      .filter((s) => s && s.url)
      .slice(0, 40)
      .map((s) => {
        const langInfo = normalizeLang(s.language || s.display || "");
        const name = cleanSubDisplayName(s.release || s.display || "Wyzie subtitle");
        return {
          source: "Wyzie",
          lang: langInfo.lang,
          lang2: langInfo.lang2,
          langName: langInfo.langName,
          name,
          qualityTag: extractQualityTag(name),
          hi: Boolean(s.isHearingImpaired),
          downloads: s.rank && typeof s.rank.score === "number" ? s.rank.score : 0,
          url: s.url,
          dedupeKey: s.url,
          priority: 0
        };
      });
  } catch {
    return [];
  }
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

    if (sc > bestScore) {
      bestScore = sc;
      best = sh;
    }
  }
  return bestScore >= 90 ? best : null;
}

async function fetchGestdown(match, sNum, eNum, lang3) {
  try {
    const lang2 = LANG2_MAP[lang3] || "en";
    const sResp = await fetch(`https://api.gestdown.info/shows/search/${encodeURIComponent(match.name)}`);
    if (!sResp.ok) return [];
    const sData = await sResp.json();
    const show = findBestGestdownShow(sData && sData.shows, match.name, match.year || "");
    if (!show || !show.id) return [];

    const gResp = await fetch(`https://api.gestdown.info/subtitles/get/${show.id}/${sNum}/${eNum}/${lang2}`);
    if (!gResp.ok) return [];
    const gData = await gResp.json();
    const list = gData && Array.isArray(gData.matchingSubtitles) ? gData.matchingSubtitles : [];
    const seTag = `S${String(sNum).padStart(2, "0")}E${String(eNum).padStart(2, "0")}`;
    const langInfo = normalizeLang(lang3);

    return list
      .filter((s) => s && s.subtitleId)
      .map((s) => {
        const ver = s.version || s.release || "WEB";
        const name = cleanSubDisplayName(`${show.name} ${seTag} ${ver}`);
        const qList = Array.isArray(s.qualities) && s.qualities.length > 0 ? s.qualities[s.qualities.length - 1] : "";
        return {
          source: "Addic7ed",
          lang: langInfo.lang,
          lang2: langInfo.lang2,
          langName: langInfo.langName,
          name,
          qualityTag: extractQualityTag(`${ver} ${qList}`),
          hi: Boolean(s.hearingImpaired),
          downloads: parseInt(s.downloadCount, 10) || 0,
          url: `https://api.gestdown.info/subtitles/download/${s.subtitleId}`,
          dedupeKey: `add:${s.subtitleId}`,
          priority: 1
        };
      });
  } catch {
    return [];
  }
}

function mergeAndRankExternalSubs(parts, isSeries, sNum, eNum) {
  const byKey = new Map();
  for (const list of parts) {
    for (const item of list) {
      if (!item || !item.url) continue;
      const key = item.dedupeKey || item.url;
      const prev = byKey.get(key);
      if (prev) {
        // Merge metadata: keep higher downloads, HI flag, and prefer UTF-8 non-.gz URL if both are OpenSubtitles
        if (item.downloads > prev.downloads) prev.downloads = item.downloads;
        if (item.hi) prev.hi = true;
        if (!prev.qualityTag && item.qualityTag) prev.qualityTag = item.qualityTag;
        if (/strem\.io/i.test(item.url) && /\.gz(\?|$)/i.test(prev.url)) {
          prev.url = item.url;
        }
        if (item.name && item.name.length > prev.name.length && !/^Subtitle\s+\d+$/i.test(item.name)) {
          prev.name = item.name;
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
  subSectionLabel.textContent = "External Subtitles";
  subPickList.innerHTML = "";
  subPickList.appendChild(makeEmptyCell("", "Searching external subtitle providers…"));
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
  if (match.type === "movie") tasks.push(fetchYifyAndYts(match.id, wantLangs, includeAll));

  if (includeAll) {
    const osRestUrl = match.type === "series"
      ? `https://rest.opensubtitles.org/search/episode-${eNum}/imdbid-${numId}/season-${sNum}`
      : `https://rest.opensubtitles.org/search/imdbid-${numId}`;
    tasks.push(fetchOsRest(osRestUrl));
  } else {
    wantLangs.forEach((l) => {
      const osRestUrl = match.type === "series"
        ? `https://rest.opensubtitles.org/search/episode-${eNum}/imdbid-${numId}/season-${sNum}/sublanguageid-${l}`
        : `https://rest.opensubtitles.org/search/imdbid-${numId}/sublanguageid-${l}`;
      tasks.push(fetchOsRest(osRestUrl));
      if (match.type === "series") {
        tasks.push(fetchGestdown(match, sNum, eNum, l));
      }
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
  cachedMatchSubs = [];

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
    matchList.appendChild(makeEmptyCell("Enter a Title", "Type a movie or series name above to find external subtitles."));
    return;
  }

  const enc = encodeURIComponent(q);
  lastSearchedQuery = q;
  matchList.appendChild(makeEmptyCell("", "Searching IMDb, Cinemeta, and TVMaze…"));

  const sVal = parseInt(pickerSeasonInput.value, 10);
  const eVal = parseInt(pickerEpisodeInput.value, 10);
  const looksSeries = (Number.isFinite(sVal) && sVal > 0) || (Number.isFinite(eVal) && eVal > 0);

  const imdbPromise = fetch(`https://v3.sg.media-imdb.com/suggestion/x/${enc}.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const items = data && Array.isArray(data.d) ? data.d : [];
      return items
        .filter((x) => x && x.id && /^tt\d+$/i.test(x.id))
        .slice(0, 8)
        .map((x) => {
          const qid = (x.qid || "").toLowerCase();
          const type = qid === "tvseries" || qid === "tvminiseries" || qid === "tvepisode" ? "series" : "movie";
          return { id: x.id, type, name: x.l || "", year: x.y ? String(x.y) : "", srcRank: 0 };
        });
    })
    .catch(() => []);

  const cinemetaPromise = Promise.all(
    ["movie", "series"].map((type) =>
      fetch(`https://v3-cinemeta.strem.io/catalog/${type}/top/search=${enc}.json`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const metas = data && Array.isArray(data.metas) ? data.metas.slice(0, 6) : [];
          return metas
            .filter((m) => m && m.id)
            .map((m) => ({ id: m.id, type, name: m.name || "", year: m.releaseInfo || "", srcRank: 1 }));
        })
        .catch(() => [])
    )
  ).then((arrs) => [].concat(...arrs));

  const tvmazePromise = fetch(`https://api.tvmaze.com/search/shows?q=${enc}`)
    .then((r) => (r.ok ? r.json() : []))
    .then((arr) => {
      if (!Array.isArray(arr)) return [];
      return arr
        .map((entry) => entry && entry.show)
        .filter((sh) => sh && sh.externals && sh.externals.imdb && /^tt\d+$/i.test(sh.externals.imdb))
        .slice(0, 6)
        .map((sh) => ({
          id: sh.externals.imdb,
          type: "series",
          name: sh.name || "",
          year: sh.premiered ? String(sh.premiered).slice(0, 4) : "",
          srcRank: 2
        }));
    })
    .catch(() => []);

  const [imdbList, cinList, tvList] = await Promise.all([imdbPromise, cinemetaPromise, tvmazePromise]);
  if (mySeq !== searchSeq) return;
  const combined = [].concat(imdbList, cinList, tvList);

  const seen = new Set();
  const deduped = [];
  for (const item of combined) {
    const key = item.id.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }

  if (looksSeries) {
    deduped.sort((a, b) => (a.type === "series" ? 0 : 1) - (b.type === "series" ? 0 : 1) || a.srcRank - b.srcRank);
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

    btn.title = `${m.name}${m.year ? ` (${m.year})` : ""} (${m.id})`;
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

function openPickerView(preferredTab) {
  showView("picker");
  const subs = getNormalizedSiteSubs();
  const target = preferredTab || (subs.length > 0 ? "site" : "external");
  setPickerTab(target);
}

function handleEpisodeChange() {
  if (locked && locked.chosenSubUrl) {
    clearLocked();
  }
  if (currentView === "picker") {
    if (pickerTab === "site") {
      renderSiteSubsTab();
    } else if (activeMatch && activeMatch.type === "series") {
      fetchSubsForMatch(activeMatch);
    }
  }
}

async function init() {
  const prefs = await chrome.storage.local.get({
    player: "mpv",
    potplayerMode: "direct",
    sortMode: "best",
    ytdlMaxHeight: "1080",
    subLang: "dual",
    autoSub: true,
    autoPause: true,
    reuseMpv: false,
    subdlKey: "",
    wyzieKey: ""
  });

  subLangSel.value = prefs.subLang;
  ytdlMaxSel.value = String(prefs.ytdlMaxHeight || "1080");
  autoSubEnabled = Boolean(prefs.autoSub);
  autoPauseEnabled = Boolean(prefs.autoPause);
  reuseMpvEnabled = Boolean(prefs.reuseMpv);
  setSwitch(autoSubSwitch, autoSubEnabled);
  setSwitch(autoPauseSwitch, autoPauseEnabled);
  setSwitch(reuseMpvSwitch, reuseMpvEnabled);
  subdlKeyInput.value = prefs.subdlKey || "";
  wyzieKeyInput.value = prefs.wyzieKey || "";
  setSortUI(prefs.sortMode);
  setPlayerUI(prefs.player);
  setPotPlayerModeUI(prefs.potplayerMode);
  syncSubLangState();

  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = tabs && tabs[0] ? tabs[0] : null;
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
    setLocked(data[lockKey], false);
  }
  renderStreams();

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "session" && changes[key]) {
      tabState = changes[key].newValue || { streams: [], subs: [] };
      renderStreams();
    }
  });

  scanDomVideos();
}

// Navigation Listeners
settingsBtn.addEventListener("click", () => showView("settings"));
historyBtn.addEventListener("click", () => {
  showView("history");
  renderHistory();
});
pickBtn.addEventListener("click", () => openPickerView());
pickerBackBtn.addEventListener("click", () => showView("home"));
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
  if (locked) clearLocked();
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

// Up / Down Stepper Buttons (Shift-click steps by 10 per Apple HIG steppers.md)
document.querySelectorAll(".stepper-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const targetId = btn.dataset.stepTarget;
    const baseStep = parseInt(btn.dataset.step, 10) || 1;
    const step = e.shiftKey ? baseStep * 10 : baseStep;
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

// Switches
autoSubSwitch.addEventListener("click", () => {
  autoSubEnabled = !autoSubEnabled;
  setSwitch(autoSubSwitch, autoSubEnabled);
  syncSubLangState();
  chrome.storage.local.set({ autoSub: autoSubEnabled });
});

autoPauseSwitch.addEventListener("click", () => {
  autoPauseEnabled = !autoPauseEnabled;
  setSwitch(autoPauseSwitch, autoPauseEnabled);
  chrome.storage.local.set({ autoPause: autoPauseEnabled });
});

reuseMpvSwitch.addEventListener("click", () => {
  reuseMpvEnabled = !reuseMpvEnabled;
  setSwitch(reuseMpvSwitch, reuseMpvEnabled);
  chrome.storage.local.set({ reuseMpv: reuseMpvEnabled });
});

allLangSwitch.addEventListener("click", () => {
  allLangsEnabled = !allLangsEnabled;
  setSwitch(allLangSwitch, allLangsEnabled);
  if (isKeywordMode) {
    searchKeywordSubtitles();
  } else if (activeMatch) {
    fetchSubsForMatch(activeMatch);
  } else {
    renderSubPickList();
  }
});

// Playback & Stream Controls
playTopBtn.addEventListener("click", () => {
  const top = getTopStream();
  if (top) {
    launchStream(top);
  } else if (activeTab && activeTab.url && isYtdlpPlatformUrl(activeTab.url)) {
    launchCurrentPage();
  }
});

queueTopBtn.addEventListener("click", () => {
  const top = getTopStream();
  if (top) {
    launchStream(top, { action: "queue" });
  } else if (activeTab && activeTab.url && isYtdlpPlatformUrl(activeTab.url)) {
    launchStream({ url: activeTab.url, referer: "", origin: "" }, { mode: "page", action: "queue" });
  }
});

playPageBtn.addEventListener("click", launchCurrentPage);
playPageFooterBtn.addEventListener("click", launchCurrentPage);

btnMpv.addEventListener("click", () => {
  setPlayerUI("mpv");
  chrome.storage.local.set({ player: "mpv" });
  renderStreams();
});

btnPot.addEventListener("click", () => {
  setPlayerUI("potplayer");
  chrome.storage.local.set({ player: "potplayer" });
  renderStreams();
});

if (potDirectBtn) {
  potDirectBtn.addEventListener("click", () => {
    setPotPlayerModeUI("direct");
    chrome.storage.local.set({ potplayerMode: "direct" });
  });
}

if (potHandlerBtn) {
  potHandlerBtn.addEventListener("click", () => {
    setPotPlayerModeUI("handler");
    chrome.storage.local.set({ potplayerMode: "handler" });
  });
}

subLangSel.addEventListener("change", () => {
  chrome.storage.local.set({ subLang: subLangSel.value });
  siteLangUserChosen = false;
  renderSiteSubsSummary();
  if (locked && locked.imdbId && !locked.chosenSubUrl) {
    const modeNote = subLangSel.value === "dual" ? "BN + EN" : subLangSel.value.toUpperCase();
    const base = locked.label.replace(/\s*·\s*Auto\s+.*$/, "");
    setLocked({ ...locked, label: `${base} · Auto ${modeNote}` });
  }
  if (currentView === "picker") {
    if (pickerTab === "site") {
      renderSiteSubsTab();
    } else if (isKeywordMode) {
      searchKeywordSubtitles();
    } else if (activeMatch) {
      fetchSubsForMatch(activeMatch);
    }
  }
});

lockedSendBtn.addEventListener("click", () => {
  if (!locked) return;
  const sent = injectSubtitleLive({
    imdbId: locked.imdbId || "",
    imdbType: locked.imdbType || "movie",
    chosenSubUrl: locked.chosenSubUrl || "",
    chosenSubName: locked.chosenSubName || "",
    chosenSubLang: locked.chosenSubLang || "",
    chosenSubSource: locked.chosenSubSource || "",
    chosenSubReferer: locked.chosenSubReferer || "",
    autoSub: !locked.chosenSubUrl,
    subLabel: locked.label
  });
  const pLabel = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
  showStatus((sent && sent.status) || `Sent subtitle to ${pLabel} (if running).`);
});

lockedClear.addEventListener("click", () => {
  clearLocked();
  if (currentView === "picker" && pickerTab === "site") renderSiteSubsTab();
  showStatus("Cleared subtitle lock.");
});

sortBestBtn.addEventListener("click", () => {
  setSortUI("best");
  chrome.storage.local.set({ sortMode: "best" });
  renderStreams();
});

sortNewBtn.addEventListener("click", () => {
  setSortUI("newest");
  chrome.storage.local.set({ sortMode: "newest" });
  renderStreams();
});

clearStreamsBtn.addEventListener("click", () => {
  if (!activeTab) return;
  chrome.runtime.sendMessage({ action: "clearTab", tabId: activeTab.id }, () => {
    tabState = { streams: [], subs: [] };
    domStreams = [];
    probedCache.clear();
    showHiddenClips = false;
    siteLangUserChosen = false;
    renderStreams();
    showStatus("Cleared streams and site subtitles for this tab.");
  });
});

// Picker & History & Settings Actions
keywordSubBtn.addEventListener("click", searchKeywordSubtitles);
subFilterInput.addEventListener("input", renderSubPickList);

clearHistoryBtn.addEventListener("click", async () => {
  await chrome.storage.local.set({ watchHistory: [] });
  renderHistory();
  showStatus("Cleared recent videos.");
});

ytdlMaxSel.addEventListener("change", () => {
  chrome.storage.local.set({ ytdlMaxHeight: ytdlMaxSel.value });
});

subdlKeyInput.addEventListener("input", () => {
  chrome.storage.local.set({ subdlKey: subdlKeyInput.value.trim() });
});

wyzieKeyInput.addEventListener("input", () => {
  chrome.storage.local.set({ wyzieKey: wyzieKeyInput.value.trim() });
});

init();
