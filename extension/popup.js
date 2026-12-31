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
const siteSubBadge = document.getElementById("siteSubBadge");
const playTopBtn = document.getElementById("playTopBtn");
const playTopLabel = document.getElementById("playTopLabel");
const queueTopBtn = document.getElementById("queueTopBtn");
const heroPageRow = document.getElementById("heroPageRow");
const playPageBtn = document.getElementById("playPageBtn");
const footerPageRow = document.getElementById("footerPageRow");
const playPageFooterBtn = document.getElementById("playPageFooterBtn");

const btnMpv = document.getElementById("btnMpv");
const btnPot = document.getElementById("btnPot");
const titleInput = document.getElementById("titleInput");
const seasonInput = document.getElementById("seasonInput");
const episodeInput = document.getElementById("episodeInput");
const lockedPill = document.getElementById("lockedPill");
const lockedText = document.getElementById("lockedText");
const lockedSendBtn = document.getElementById("lockedSendBtn");
const lockedClear = document.getElementById("lockedClear");
const subLangSel = document.getElementById("subLangSel");
const autoSubSwitch = document.getElementById("autoSubSwitch");
const siteSubRow = document.getElementById("siteSubRow");
const siteSubSel = document.getElementById("siteSubSel");

const streamCountLbl = document.getElementById("streamCountLbl");
const sortGroup = document.getElementById("sortGroup");
const sortBestBtn = document.getElementById("sortBestBtn");
const sortNewBtn = document.getElementById("sortNewBtn");
const clearStreamsBtn = document.getElementById("clearStreamsBtn");
const streamList = document.getElementById("streamList");
const statusLbl = document.getElementById("statusLbl");
const protocolLink = document.getElementById("protocolLink");

// Picker Controls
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
const subdlKeyInput = document.getElementById("subdlKeyInput");
const autoPauseSwitch = document.getElementById("autoPauseSwitch");
const reuseMpvSwitch = document.getElementById("reuseMpvSwitch");

// State
let currentView = "home"; // "home" | "picker" | "history" | "settings"
let selectedPlayer = "mpv";
let sortMode = "best"; // "best" | "newest"
let autoSubEnabled = true;
let autoPauseEnabled = true;
let reuseMpvEnabled = false;
let allLangsEnabled = false;
let showHiddenClips = false;
let activeTab = null;
let tabState = { streams: [], subs: [] };
let domStreams = [];
let locked = null; // { imdbId, imdbType, chosenSubUrl, label }
let activeMatch = null; // { id, type, name, year }
let isKeywordMode = false;
let cachedMatchSubs = [];
let siteSubUserChosen = false;
let searchSeq = 0;
let subSeq = 0;
let lastSearchedQuery = "";
let statusTimer = null;
const probedCache = new Map(); // url -> { state: "pending"|"done"|"encrypted"|"fail", heights: [], hasSubs: false }

const YTDLP_HOST_REGEX = /(?:^|\.)(youtube\.com|youtu\.be|twitch\.tv|vimeo\.com|reddit\.com|facebook\.com|fb\.watch|x\.com|twitter\.com|tiktok\.com|dailymotion\.com|instagram\.com|bilibili\.com|kick\.com|rumble\.com|soundcloud\.com)$/i;

const LANG2_MAP = {
  eng: "en",
  ben: "bn",
  hin: "hi",
  spa: "es",
  ara: "ar",
  jpn: "ja",
  kor: "ko",
  fre: "fr"
};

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

function makeEmptyCell(title, desc) {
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

function parseTabTitle(raw) {
  let t = (raw || "").trim();
  let season = "";
  let episode = "";

  // Strip leading notification count e.g. "(3) Video Title - YouTube"
  t = t.replace(/^\(\d+\)\s*/, "");

  // Strip trailing " - SiteName" / " | SiteName"
  t = t.replace(/\s+[\|\-\u2013\u2014]\s+[^\|\-\u2013\u2014]{2,40}$/, "");

  const seMatch = t.match(/\bS(\d{1,2})\s*E(\d{1,4})\b/i);
  const fullSeMatch = t.match(/\bSeason\s+(\d{1,2})\s*(?:Episode|Ep\.?)\s*(\d{1,4})\b/i);
  const epOnlyMatch = t.match(/\b(?:Episode|Ep\.?)\s*(\d{1,4})\b/i);
  if (seMatch) {
    season = String(parseInt(seMatch[1], 10));
    episode = String(parseInt(seMatch[2], 10));
    t = t.replace(/[\(\[\s]*\bS\d{1,2}\s*E\d{1,4}\b.*$/i, "");
  } else if (fullSeMatch) {
    season = String(parseInt(fullSeMatch[1], 10));
    episode = String(parseInt(fullSeMatch[2], 10));
    t = t.replace(/[\(\[\s]*\bSeason\s+\d{1,2}\s*(?:Episode|Ep\.?)\s*\d{1,4}\b.*$/i, "");
  } else if (epOnlyMatch) {
    episode = String(parseInt(epOnlyMatch[1], 10));
    t = t.replace(/[\(\[\s]*\b(?:Episode|Ep\.?)\s*\d{1,4}\b.*$/i, "");
  }

  t = t.replace(/^\s*watch\s+/i, "");
  t = t.replace(/\b(full\s+movie|online\s+free|watch\s+online|free\s+streaming|subtitles?|eng\s+sub|english|indonesian|multi\s*sub|subbed|dubbed|online|free|hd|fhd|uhd|4k|1080p|720p|480p)\b/gi, "");
  // Clean up empty brackets left after stripping tags (e.g. "ONE PIECE ()") and dangling "(" / "["
  t = t.replace(/\(\s*\)|\[\s*\]/g, " ");
  t = t.replace(/\s{2,}/g, " ").replace(/[\s\(\[\{\|\-\u2013\u2014:,]+$/, "").trim();
  // If an opening paren has no matching closing paren at the end, strip it cleanly
  const openP = (t.match(/\(/g) || []).length;
  const closeP = (t.match(/\)/g) || []).length;
  if (openP > closeP) {
    t = t.replace(/\([^)]*$/, "").trim();
  }

  return { title: t, season, episode };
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

function setPlayerUI(player) {
  selectedPlayer = player === "potplayer" ? "potplayer" : "mpv";
  btnMpv.setAttribute("aria-pressed", String(selectedPlayer === "mpv"));
  btnPot.setAttribute("aria-pressed", String(selectedPlayer === "potplayer"));
}

function setSortUI(mode) {
  sortMode = mode === "newest" ? "newest" : "best";
  sortBestBtn.setAttribute("aria-pressed", String(sortMode === "best"));
  sortNewBtn.setAttribute("aria-pressed", String(sortMode === "newest"));
}

function syncSubLangState() {
  subLangSel.classList.toggle("popup-select--dimmed", !autoSubEnabled && !(locked && locked.imdbId));
}

function scoreSiteSubUrl(url) {
  const lower = (url || "").toLowerCase();
  const want = subLangSel.value;
  if ((want === "ben" || want === "dual") && /(bangla|bengali|[._\/-]bn[._\/-]|[._\/-]ben[._\/-])/.test(lower)) return 30;
  if ((want === "eng" || want === "dual") && /(english|[._\/-]en[._\/-]|[._\/-]eng[._\/-])/.test(lower)) return 20;
  if (lower.endsWith(".srt")) return 5;
  return 1;
}

function shortSubLabel(url) {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || u.hostname;
    const prev = parts.length > 1 ? parts[parts.length - 2] + "/" : "";
    const label = prev + decodeURIComponent(last);
    return label.length > 36 ? "…" + label.slice(-34) : label;
  } catch {
    return url.slice(0, 36);
  }
}

function renderSiteSubs() {
  const subs = tabState.subs || [];
  siteSubBadge.hidden = subs.length === 0;
  if (subs.length === 0) {
    siteSubRow.hidden = true;
    siteSubSel.innerHTML = "";
    siteSubUserChosen = false;
    return;
  }

  const prevVal = siteSubUserChosen ? siteSubSel.value : null;
  const ranked = [...subs].sort((a, b) => scoreSiteSubUrl(b.url) - scoreSiteSubUrl(a.url));
  siteSubSel.innerHTML = "";

  ranked.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.url;
    opt.textContent = shortSubLabel(s.url);
    opt.title = s.url;
    siteSubSel.appendChild(opt);
  });

  const noneOpt = document.createElement("option");
  noneOpt.value = "";
  noneOpt.textContent = "None";
  siteSubSel.appendChild(noneOpt);

  if (prevVal !== null) {
    const stillExists = Array.from(siteSubSel.options).some((o) => o.value === prevVal);
    if (stillExists) siteSubSel.value = prevVal;
  }

  siteSubRow.hidden = false;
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
  } catch {
    // Restricted page (chrome:// etc.) — ignore safely
  }
}

async function launchStream(stream, opts = {}) {
  await pauseBrowserTabMedia();

  const isPageMode = opts.mode === "page";
  const action = opts.action || (reuseMpvEnabled ? "replace" : "new");
  const siteSub = !isPageMode && !siteSubRow.hidden ? (siteSubSel.value || "") : "";
  const referer = isPageMode ? "" : (stream.referer || (activeTab && activeTab.url ? activeTab.url : ""));
  let origin = isPageMode ? "" : (stream.origin || "");
  if (!isPageMode && !origin && referer) {
    try { origin = new URL(referer).origin; } catch {}
  }

  const sVal = parseInt(seasonInput.value, 10);
  const eVal = parseInt(episodeInput.value, 10);
  const subdlKey = subdlKeyInput.value.trim();
  const ytdlMaxHeight = parseInt(ytdlMaxSel.value, 10) || 1080;
  const titleVal = (opts.title !== undefined ? opts.title : titleInput.value).trim();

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
    subUrl: siteSub,
    subLang: subLangSel.value,
    autoSub: locked && locked.chosenSubUrl ? false : autoSubEnabled,
    player: selectedPlayer
  };

  if (subdlKey && !(locked && locked.chosenSubUrl)) {
    payload.subdlKey = subdlKey;
  }

  if (locked) {
    if (locked.imdbId) {
      payload.imdbId = locked.imdbId;
      payload.imdbType = locked.imdbType || "movie";
    }
    if (locked.chosenSubUrl) {
      payload.chosenSubUrl = locked.chosenSubUrl;
    }
  }

  saveHistoryEntry({ url: stream.url, mode: payload.mode, referer, origin, title: titleVal || stream.url });

  const b64 = encodePayload(payload);
  const uri = `mpvplay://open?d=${b64}`;

  protocolLink.href = uri;
  protocolLink.click();

  const label = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
  if (action === "queue") {
    showStatus(`Queued in ${label}.`);
  } else {
    showStatus(isPageMode
      ? `Launching ${label} via yt-dlp (max ${ytdlMaxHeight}p)…`
      : `Launching ${label}${payload.autoSub || payload.chosenSubUrl ? " with subtitles" : ""}…`);
  }
}

function injectSubtitleLive(opts = {}) {
  const sVal = parseInt(seasonInput.value, 10);
  const eVal = parseInt(episodeInput.value, 10);
  const subdlKey = subdlKeyInput.value.trim();
  const titleVal = titleInput.value.trim();
  const useChosen = opts.chosenSubUrl !== undefined ? opts.chosenSubUrl : (locked ? locked.chosenSubUrl : "");
  const useImdbId = opts.imdbId !== undefined ? opts.imdbId : (locked ? locked.imdbId : "");
  const useImdbType = opts.imdbType !== undefined ? opts.imdbType : (locked ? locked.imdbType : "movie");
  const useSiteSub = opts.subUrl || "";
  const top = getTopStream();
  const referer = opts.referer || (top && top.referer) || (activeTab && activeTab.url ? activeTab.url : "");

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
    subLabel: opts.subLabel || (locked ? locked.label : "")
  };

  if (useImdbId) {
    payload.imdbId = useImdbId;
    payload.imdbType = useImdbType || "movie";
  }
  if (useChosen) {
    payload.chosenSubUrl = useChosen;
  }
  if (subdlKey && !useChosen && !useSiteSub) {
    payload.subdlKey = subdlKey;
  }

  const b64 = encodePayload(payload);
  protocolLink.href = `mpvplay://open?d=${b64}`;
  protocolLink.click();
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

  // Encrypted / obfuscated playlist -> always lowest rank
  if (probed && probed.state === "encrypted") {
    return {
      effectiveScore: -300,
      tier: "low",
      displayKind: rawKind,
      pillText: "Encrypted",
      isEncrypted: true,
      hasVideoAndAudio: false,
      isAudioOnly: false,
      isRealMaster: false,
      maxHeight: 0,
      heights: [],
      hasSubs: false
    };
  }

  const isAudioOnly = Boolean(s.isAudio || (probed && probed.state === "done" && probed.isAudioOnly));
  if (isAudioOnly) {
    return {
      effectiveScore: -200,
      tier: "muted",
      displayKind: "AUDIO",
      pillText: "Audio Only",
      isEncrypted: false,
      hasVideoAndAudio: false,
      isAudioOnly: true,
      isRealMaster: false,
      maxHeight: 0,
      heights: [],
      hasSubs: false
    };
  }

  if (s.isJunk) {
    return {
      effectiveScore: -180,
      tier: "muted",
      displayKind: rawKind,
      pillText: "Short Clip",
      isEncrypted: false,
      hasVideoAndAudio: false,
      isAudioOnly: false,
      isRealMaster: false,
      maxHeight: 0,
      heights: [],
      hasSubs: false
    };
  }

  const heights = probed && probed.state === "done" ? probed.heights : [];
  const hasSubs = Boolean(probed && probed.state === "done" && probed.hasSubs);
  const isRealMaster = Boolean(probed && probed.state === "done" && probed.isRealMaster);
  const isMediaPlaylist = Boolean(probed && probed.state === "done" && probed.isMediaPlaylist);
  const maxHeight = heights.length > 0 ? heights[0] : parseHeightNum(s.quality);

  const displayKind = isRealMaster ? "MASTER" : (isMediaPlaylist ? "HLS" : rawKind);

  // Combined Video + Audio detection:
  // - Confirmed HLS master playlist (#EXT-X-STREAM-INF, with muxed or linked audio)
  // - Direct muxed container (MKV / MP4 / WEBM) or DASH MPD
  const hasVideoAndAudio = Boolean(
    isRealMaster ||
    (probed && probed.state === "done" && probed.hasAudio) ||
    isDirectVideo ||
    rawKind === "DASH"
  );

  // Compute strict quality score: Video+Audio & higher resolution always float to top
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
    // Unprobed guessed master (e.g. CORS-blocked) — below confirmed real master
    score += 130;
  } else {
    // Single HLS media playlist / variant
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

  // Assign visual quality rank tier (Green -> Blue -> Amber -> Red)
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

  // Build concise, informative pill label
  let pillText = displayKind;
  if (heights.length > 0) {
    pillText = `${displayKind} ${heights.slice(0, 3).map((h) => `${h}p`).join("/")}`;
  } else if (s.quality && !displayKind.includes(s.quality)) {
    pillText = `${displayKind} ${s.quality}`;
  }

  return {
    effectiveScore: score,
    tier,
    displayKind,
    pillText,
    isEncrypted: false,
    hasVideoAndAudio,
    isAudioOnly: false,
    isRealMaster,
    maxHeight,
    heights,
    hasSubs
  };
}

function getAllStreamsMerged() {
  const map = new Map();
  for (const s of (tabState.streams || [])) {
    if (s && s.url) map.set(s.url, s);
  }
  for (const ds of domStreams) {
    if (ds && ds.url && !map.has(ds.url)) {
      map.set(ds.url, ds);
    }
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
  renderSiteSubs();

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

  // Streams captured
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
      if (typeof content === "string") {
        span.textContent = content;
      } else {
        span.appendChild(content);
      }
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

  // Probe up to 8 HLS/MASTER playlists so true Video+Audio masters always float to #1
  visible
    .filter((s) => !s.isAudio && !s.isJunk && /\.m3u8/i.test(s.url))
    .slice(0, 8)
    .forEach((s) => probeMasterPlaylist(s));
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
      // Avoid falsely flagging empty, HTML, XML, or JSON responses as encrypted playlists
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
    const hasSubs = /#EXT-X-MEDIA:[^\r\n]*TYPE=SUBTITLES/i.test(text);
    const hasSeparateAudio = /#EXT-X-MEDIA:[^\r\n]*TYPE=AUDIO/i.test(text);
    const hasMuxedAudio = /CODECS="[^"]*(mp4a|ac-3|ec-3|opus|aac)/i.test(text);
    const hasVideoCodec = /CODECS="[^"]*(avc1|hvc1|hev1|vp09|av01|mp4v)/i.test(text);
    const isAudioOnly = (isRealMaster && hasMuxedAudio && !hasVideoCodec && heights.length === 0)
      || (isMediaPlaylist && /#EXT-X-MAP:[^\r\n]*audio/i.test(text));
    const hasAudio = !isAudioOnly && (isRealMaster || hasSeparateAudio || hasMuxedAudio);

    probedCache.set(stream.url, { state: "done", heights, hasSubs, isRealMaster, isMediaPlaylist, hasAudio, isAudioOnly });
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
        const found = [];
        const add = (src) => {
          if (!src || !/^https?:\/\//i.test(src)) return;
          found.push({ url: src, referer: location.href, origin: location.origin });
        };
        document.querySelectorAll("video").forEach((v) => {
          add(v.currentSrc || v.src);
          v.querySelectorAll("source").forEach((s) => add(s.src));
        });
        return found;
      }
    });
    const collected = [];
    const seen = new Set();
    for (const r of (results || [])) {
      for (const item of (r && Array.isArray(r.result) ? r.result : [])) {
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
    }
    domStreams = collected;
    if (collected.length > 0) renderStreams();
  } catch {
    // Restricted page — ignore
  }
}

function setLocked(info, persist = true) {
  locked = info;
  if (locked && locked.label) {
    lockedText.textContent = locked.label;
    lockedPill.hidden = false;
  } else {
    lockedText.textContent = "";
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

function renderSubPickList() {
  subPickList.innerHTML = "";
  if (!activeMatch && !isKeywordMode) return;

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
        imdbId: activeMatch.id,
        imdbType: activeMatch.type,
        chosenSubUrl: "",
        label: `${activeMatch.name}${yr} · Auto ${modeNote}`
      };
      setLocked(lockInfo);
      injectSubtitleLive({
        imdbId: lockInfo.imdbId,
        imdbType: lockInfo.imdbType,
        chosenSubUrl: "",
        autoSub: true,
        subLabel: lockInfo.label
      });
      const pLabel = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
      showView("home");
      showStatus(`Locked & sent to ${pLabel} (if running).`);
    });
    subPickList.appendChild(autoBtn);
  }

  const wanted = getWantedLangs();
  const wanted2 = wanted.map((l) => LANG2_MAP[l] || l);
  let filtered = allLangsEnabled
    ? cachedMatchSubs
    : cachedMatchSubs.filter((s) => wanted.includes(s.lang) || wanted2.includes(s.lang2));

  subFilterInput.hidden = !(filtered.length > 5 || subFilterInput.value.trim());
  const qFilter = subFilterInput.value.trim().toLowerCase();
  if (qFilter) {
    filtered = filtered.filter((s) => `${s.source} ${s.lang} ${s.name}`.toLowerCase().includes(qFilter));
  }

  const shown = filtered.slice(0, 50);
  if (shown.length === 0) {
    subSectionLabel.textContent = "Subtitles (0)";
    const msg = qFilter
      ? `No subtitles match "${subFilterInput.value.trim()}".`
      : (cachedMatchSubs.length > 0
        ? `No ${wanted.join("/")} subtitles (${cachedMatchSubs.length} in other languages). Turn on All Languages.`
        : "No subtitles found across providers.");
    subPickList.appendChild(makeEmptyCell("", msg));
    return;
  }

  subSectionLabel.textContent = `Subtitles (${shown.length})`;

  shown.forEach((sub, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "list-row";

    const main = document.createElement("div");
    main.className = "picker-row-main";

    const titleEl = document.createElement("div");
    titleEl.className = "picker-row-title";
    titleEl.textContent = sub.name;
    titleEl.title = sub.name;

    const metaParts = [sub.source, sub.lang.toUpperCase()];
    if (sub.downloads > 0) metaParts.push(`${sub.downloads.toLocaleString()} downloads`);
    const subEl = document.createElement("div");
    subEl.className = "picker-row-sub";
    subEl.textContent = metaParts.join(" · ");

    main.appendChild(titleEl);
    main.appendChild(subEl);
    btn.appendChild(main);
    btn.appendChild(ICONS.chevron());

    const num = idx + 1;
    btn.addEventListener("click", () => {
      const baseName = activeMatch
        ? `${activeMatch.name}${activeMatch.year ? ` (${activeMatch.year})` : ""}`
        : (titleInput.value.trim() || "Keyword");
      const lockInfo = {
        imdbId: activeMatch ? activeMatch.id : "",
        imdbType: activeMatch ? activeMatch.type : "movie",
        chosenSubUrl: sub.url,
        label: `${baseName} · ${sub.source} ${sub.lang.toUpperCase()} #${num}`
      };
      setLocked(lockInfo);
      injectSubtitleLive({
        imdbId: lockInfo.imdbId,
        imdbType: lockInfo.imdbType,
        chosenSubUrl: lockInfo.chosenSubUrl,
        autoSub: false,
        subLabel: `${sub.source} ${sub.lang.toUpperCase()} #${num}`
      });
      const pLabel = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
      showView("home");
      showStatus(`Subtitle locked & sent to ${pLabel} (if running).`);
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
      .map((s) => ({
        source: "OS",
        lang: (s.SubLanguageID || "und").toLowerCase(),
        lang2: (s.ISO639 || "").toLowerCase(),
        name: s.SubFileName || s.MovieReleaseName || `ID ${s.IDSubtitleFile}`,
        downloads: parseInt(s.SubDownloadsCnt, 10) || 0,
        url: s.SubDownloadLink,
        priority: 2
      }));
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

      const rawLang = langMatch[1].trim().toLowerCase();
      let lang3 = "";
      if (rawLang === "bengali" || rawLang === "bangla") lang3 = "ben";
      else if (rawLang === "english") lang3 = "eng";
      else if (rawLang === "hindi") lang3 = "hin";
      else if (rawLang === "spanish") lang3 = "spa";
      else if (rawLang === "arabic") lang3 = "ara";
      else if (rawLang === "japanese") lang3 = "jpn";
      else if (rawLang === "korean") lang3 = "kor";
      else if (rawLang === "french") lang3 = "fre";
      else if (!includeAll) continue;
      else lang3 = rawLang.slice(0, 3);

      if (!includeAll && !wantLangs.includes(lang3)) continue;

      const slug = hrefMatch[1];
      const ratingMatch = row.match(/rating-cell[^>]*>\s*<span[^>]*>\s*(-?\d+)\s*</i);
      const rating = ratingMatch ? parseInt(ratingMatch[1], 10) : 0;
      const relMatch = row.match(/<a[^>]*href="\/subtitles\/[^"]+"[^>]*>([\s\S]*?)<\/a>/i);
      const rawName = relMatch ? relMatch[1].replace(/<[^>]+>/g, " ").replace(/^\s*subtitle\s*/i, "").replace(/\s+/g, " ").trim() : slug;

      results.push({
        source: sourceName,
        lang: lang3,
        lang2: LANG2_MAP[lang3] || "",
        name: rawName || slug,
        downloads: rating,
        url: `${zipPrefix}${slug}.zip`,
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
    const reverse2 = { en: "eng", bn: "ben", hi: "hin", es: "spa", ar: "ara", ja: "jpn", ko: "kor", fr: "fre" };
    return list
      .filter((s) => s && s.url)
      .slice(0, 25)
      .map((s) => {
        const l2 = (s.language || "en").toLowerCase().slice(0, 2);
        const dlUrl = /^https?:\/\//i.test(s.url) ? s.url : `https://dl.subdl.com${s.url}`;
        return {
          source: "SubDL",
          lang: reverse2[l2] || l2,
          lang2: l2,
          name: s.release_name || s.name || "SubDL subtitle",
          downloads: 0,
          url: dlUrl,
          priority: 0
        };
      });
  } catch {
    return [];
  }
}

async function fetchGestdown(showName, sNum, eNum, lang3) {
  try {
    const lang2 = LANG2_MAP[lang3] || "en";
    const sResp = await fetch(`https://api.gestdown.info/shows/search/${encodeURIComponent(showName)}`);
    if (!sResp.ok) return [];
    const sData = await sResp.json();
    const show = sData && Array.isArray(sData.shows) && sData.shows.length > 0 ? sData.shows[0] : null;
    if (!show || !show.id) return [];

    const gResp = await fetch(`https://api.gestdown.info/subtitles/get/${show.id}/${sNum}/${eNum}/${lang2}`);
    if (!gResp.ok) return [];
    const gData = await gResp.json();
    const list = gData && Array.isArray(gData.matchingSubtitles) ? gData.matchingSubtitles : [];
    return list
      .filter((s) => s && s.subtitleId)
      .map((s) => ({
        source: "Addic7ed",
        lang: lang3,
        lang2,
        name: s.version || s.release || show.name,
        downloads: parseInt(s.downloadCount, 10) || 0,
        url: `https://api.gestdown.info/subtitles/download/${s.subtitleId}`,
        priority: 1
      }));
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
      .map((s) => ({
        source: "OS-v3",
        lang: (s.lang || "und").toLowerCase(),
        lang2: "",
        name: `ID ${s.id}`,
        downloads: 0,
        url: s.url,
        priority: 3
      }));
  } catch {
    return [];
  }
}

async function fetchSubsForMatch(match) {
  const mySeq = ++subSeq;
  activeMatch = match;
  isKeywordMode = false;
  subFilterInput.value = "";
  subFilterInput.hidden = true;
  subSection.hidden = false;
  subSectionLabel.textContent = "Subtitles";
  subPickList.innerHTML = "";
  subPickList.appendChild(makeEmptyCell("", `Searching providers${subdlKeyInput.value.trim() ? " including SubDL" : ""}…`));
  cachedMatchSubs = [];

  const s = parseInt(seasonInput.value, 10);
  const e = parseInt(episodeInput.value, 10);
  const sNum = Number.isFinite(s) && s > 0 ? s : 1;
  const eNum = Number.isFinite(e) && e > 0 ? e : 1;
  const numId = String(match.id || "").replace(/^tt/i, "");
  const wantLangs = getWantedLangs();
  const includeAll = allLangsEnabled;
  const subdlKey = subdlKeyInput.value.trim();

  const tasks = [fetchOsV3(match, sNum, eNum)];
  if (subdlKey) tasks.push(fetchSubdl(subdlKey, match, sNum, eNum, wantLangs, includeAll));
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
        tasks.push(fetchGestdown(match.name, sNum, eNum, l));
      }
    });
  }

  const parts = await Promise.all(tasks);
  if (mySeq !== subSeq) return;

  const merged = [].concat(...parts);
  merged.sort((a, b) => {
    if (subLangSel.value === "dual") {
      const aIsBn = a.lang === "ben" ? 0 : 1;
      const bIsBn = b.lang === "ben" ? 0 : 1;
      if (aIsBn !== bIsBn && a.priority === b.priority) return aIsBn - bIsBn;
    }
    return a.priority - b.priority || b.downloads - a.downloads;
  });

  const seenUrls = new Set();
  cachedMatchSubs = merged.filter((item) => {
    if (seenUrls.has(item.url)) return false;
    seenUrls.add(item.url);
    return true;
  });

  renderSubPickList();
}

async function searchKeywordSubtitles() {
  const mySeq = ++subSeq;
  const q = titleInput.value.trim();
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

  cachedMatchSubs = [].concat(...parts);
  renderSubPickList();
}

async function searchMatches() {
  const mySeq = ++searchSeq;
  const q = titleInput.value.trim();
  matchList.innerHTML = "";
  subSection.hidden = true;
  pickerStatus.textContent = "";
  activeMatch = null;
  isKeywordMode = false;

  if (!q) {
    matchList.appendChild(makeEmptyCell("Enter a Title", "Type a movie or series name above to find subtitles."));
    return;
  }

  const enc = encodeURIComponent(q);
  lastSearchedQuery = q;
  matchList.appendChild(makeEmptyCell("", "Searching IMDb, Cinemeta, and TVMaze…"));

  const sVal = parseInt(seasonInput.value, 10);
  const eVal = parseInt(episodeInput.value, 10);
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

  pickerStatus.textContent = `${deduped.length} found`;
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

function openPickerView() {
  pickerTitleInput.value = titleInput.value;
  pickerSeasonInput.value = seasonInput.value;
  pickerEpisodeInput.value = episodeInput.value;
  showView("picker");
  const curQ = titleInput.value.trim();
  const hasCachedMatches = lastSearchedQuery && curQ === lastSearchedQuery && matchList.querySelector("button.list-row");
  if (!hasCachedMatches) {
    searchMatches();
  }
}

function handleEpisodeChange() {
  // Bug fix: clear specific subtitle file lock if user changes season/episode
  if (locked && locked.chosenSubUrl) {
    clearLocked();
  }
  if (activeMatch && activeMatch.type === "series" && currentView === "picker") {
    fetchSubsForMatch(activeMatch);
  }
}

async function init() {
  const prefs = await chrome.storage.local.get({
    player: "mpv",
    sortMode: "best",
    ytdlMaxHeight: "1080",
    subLang: "dual",
    autoSub: true,
    autoPause: true,
    reuseMpv: false,
    subdlKey: ""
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
  setSortUI(prefs.sortMode);
  setPlayerUI(prefs.player);
  syncSubLangState();

  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = tabs && tabs[0] ? tabs[0] : null;
  if (!activeTab) return;

  const parsed = parseTabTitle(activeTab.title || "");
  titleInput.value = parsed.title;
  titleInput.title = parsed.title;
  if (parsed.season) seasonInput.value = parsed.season;
  if (parsed.episode) episodeInput.value = parsed.episode;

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
pickBtn.addEventListener("click", openPickerView);
pickerBackBtn.addEventListener("click", () => showView("home"));
historyBackBtn.addEventListener("click", () => showView("home"));
settingsBackBtn.addEventListener("click", () => showView("home"));

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && currentView !== "home") {
    e.preventDefault();
    showView("home");
  }
});

// Title & Picker Input Synchronization
titleInput.addEventListener("input", () => {
  titleInput.title = titleInput.value;
  if (locked) clearLocked();
});
titleInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    openPickerView();
  }
});

function syncEpisodeValue(source, target) {
  target.value = source.value;
  handleEpisodeChange();
}

seasonInput.addEventListener("input", () => syncEpisodeValue(seasonInput, pickerSeasonInput));
seasonInput.addEventListener("change", () => syncEpisodeValue(seasonInput, pickerSeasonInput));
episodeInput.addEventListener("input", () => syncEpisodeValue(episodeInput, pickerEpisodeInput));
episodeInput.addEventListener("change", () => syncEpisodeValue(episodeInput, pickerEpisodeInput));

pickerTitleInput.addEventListener("input", () => {
  titleInput.value = pickerTitleInput.value;
  titleInput.title = pickerTitleInput.value;
  if (locked) clearLocked();
});
pickerTitleInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    searchMatches();
  }
});
pickerSeasonInput.addEventListener("input", () => syncEpisodeValue(pickerSeasonInput, seasonInput));
pickerSeasonInput.addEventListener("change", () => syncEpisodeValue(pickerSeasonInput, seasonInput));
pickerEpisodeInput.addEventListener("input", () => syncEpisodeValue(pickerEpisodeInput, episodeInput));
pickerEpisodeInput.addEventListener("change", () => syncEpisodeValue(pickerEpisodeInput, episodeInput));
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
    if (input === seasonInput) syncEpisodeValue(seasonInput, pickerSeasonInput);
    else if (input === episodeInput) syncEpisodeValue(episodeInput, pickerEpisodeInput);
    else if (input === pickerSeasonInput) syncEpisodeValue(pickerSeasonInput, seasonInput);
    else if (input === pickerEpisodeInput) syncEpisodeValue(pickerEpisodeInput, episodeInput);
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

subLangSel.addEventListener("change", () => {
  chrome.storage.local.set({ subLang: subLangSel.value });
  renderSiteSubs();
  if (locked && locked.imdbId && !locked.chosenSubUrl) {
    const modeNote = subLangSel.value === "dual" ? "BN + EN" : subLangSel.value.toUpperCase();
    const base = locked.label.replace(/\s*·\s*Auto\s+.*$/, "");
    setLocked({ ...locked, label: `${base} · Auto ${modeNote}` });
  }
  if (currentView === "picker") {
    if (isKeywordMode) searchKeywordSubtitles();
    else if (activeMatch) fetchSubsForMatch(activeMatch);
  }
});

siteSubSel.addEventListener("change", () => {
  siteSubUserChosen = true;
  const chosenUrl = siteSubSel.value || "";
  if (chosenUrl) {
    const matched = (tabState.subs || []).find((s) => s.url === chosenUrl);
    injectSubtitleLive({
      chosenSubUrl: "",
      imdbId: "",
      autoSub: false,
      subUrl: chosenUrl,
      referer: (matched && matched.referer) || (activeTab && activeTab.url ? activeTab.url : ""),
      subLabel: shortSubLabel(chosenUrl)
    });
    const pLabel = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
    showStatus(`Site subtitle sent to ${pLabel} (if running).`);
  }
});

lockedSendBtn.addEventListener("click", () => {
  if (!locked) return;
  injectSubtitleLive({
    imdbId: locked.imdbId || "",
    imdbType: locked.imdbType || "movie",
    chosenSubUrl: locked.chosenSubUrl || "",
    autoSub: !locked.chosenSubUrl,
    subLabel: locked.label
  });
  const pLabel = selectedPlayer === "potplayer" ? "PotPlayer" : "mpv";
  showStatus(`Sent subtitle to ${pLabel} (if running).`);
});

lockedClear.addEventListener("click", () => {
  clearLocked();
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
    siteSubUserChosen = false;
    renderStreams();
    showStatus("Cleared streams for this tab.");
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

init();
