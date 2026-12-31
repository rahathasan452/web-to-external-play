// Views & Navigation
const homeView = document.getElementById("homeView");
const pickerView = document.getElementById("pickerView");
const historyView = document.getElementById("historyView");
const settingsView = document.getElementById("settingsView");

const historyBtn = document.getElementById("historyBtn");
const settingsBtn = document.getElementById("settingsBtn");
const subsBtn = document.getElementById("subsBtn");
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
const playPageBtn = document.getElementById("playPageBtn");
const footerPageRow = document.getElementById("footerPageRow");
const playPageFooterBtn = document.getElementById("playPageFooterBtn");

const pMpvKt = document.getElementById("pMpvKt");
const pMpv = document.getElementById("pMpv");
const pMx = document.getElementById("pMx");
const pAny = document.getElementById("pAny");

const titleInput = document.getElementById("titleInput");
const seasonInput = document.getElementById("seasonInput");
const episodeInput = document.getElementById("episodeInput");

const streamCountLbl = document.getElementById("streamCountLbl");
const sortGroup = document.getElementById("sortGroup");
const sortBestBtn = document.getElementById("sortBestBtn");
const sortNewBtn = document.getElementById("sortNewBtn");
const clearStreamsBtn = document.getElementById("clearStreamsBtn");
const streamList = document.getElementById("streamList");
const statusLbl = document.getElementById("statusLbl");
const intentLink = document.getElementById("intentLink");

// Picker Controls
const pickerTitleInput = document.getElementById("pickerTitleInput");
const pickerSeasonInput = document.getElementById("pickerSeasonInput");
const pickerEpisodeInput = document.getElementById("pickerEpisodeInput");
const pickerSearchBtn = document.getElementById("pickerSearchBtn");
const pickerStatus = document.getElementById("pickerStatus");
const siteSubsGroup = document.getElementById("siteSubsGroup");
const siteSubsInPicker = document.getElementById("siteSubsInPicker");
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
const autoPauseSwitch = document.getElementById("autoPauseSwitch");

const PLAYER_PACKAGES = {
  mpvkt: "live.mehiz.mpvkt",
  mpv: "is.xyz.mpv",
  mx: "com.mxtech.videoplayer.ad",
  any: ""
};

const PLAYER_LABELS = {
  mpvkt: "mpvKt",
  mpv: "mpv",
  mx: "MX Player",
  any: "Player"
};

const LANG2_MAP = {
  eng: "en", ben: "bn", hin: "hi", spa: "es",
  ara: "ar", jpn: "ja", kor: "ko", fre: "fr"
};

let currentView = "home";
let selectedPlayer = "mpvkt";
let sortMode = "best";
let autoPauseEnabled = true;
let allLangsEnabled = false;
let showHiddenClips = false;
let activeTab = null;
let tabState = { streams: [], subs: [] };
let domStreams = [];
let activeMatch = null;
let isKeywordMode = false;
let cachedMatchSubs = [];
let searchSeq = 0;
let subSeq = 0;
let statusTimer = null;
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

function buildAndroidIntentUri(streamUrl, opts = {}) {
  let scheme = "https";
  let noScheme = streamUrl || "";
  const m = noScheme.match(/^(https?):\/\/(.*)$/i);
  if (m) {
    scheme = m[1].toLowerCase();
    noScheme = m[2];
  }

  const pkg = opts.packageName || "";
  const title = (opts.title || "").trim();
  const referer = (opts.referer || "").trim();
  const origin = (opts.origin || "").trim();
  const playerKey = opts.playerKey || "mpvkt";

  const parts = [
    `scheme=${scheme}`,
    "action=android.intent.action.VIEW",
    "type=video/*"
  ];
  if (pkg) parts.push(`package=${pkg}`);
  if (title) parts.push(`S.title=${encodeURIComponent(title)}`);

  if (referer) {
    const hdrLine = origin ? `Referer: ${referer}\\nOrigin: ${origin}` : `Referer: ${referer}`;
    if (playerKey === "mx") {
      parts.push(`S.Referer=${encodeURIComponent(referer)}`);
    } else {
      parts.push(`S.http-header-fields=${encodeURIComponent(hdrLine)}`);
    }
  }

  return `intent://${noScheme}#Intent;${parts.join(";")};end`;
}

function getWantedLangs() {
  const val = subLangSel.value;
  return val === "dual" ? ["ben", "eng"] : [val];
}

function parseTabTitle(raw) {
  let t = (raw || "").trim();
  let season = "";
  let episode = "";

  t = t.replace(/^\(\d+\)\s*/, "");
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
  t = t.replace(/\(\s*\)|\[\s*\]/g, " ");
  t = t.replace(/\s{2,}/g, " ").replace(/[\s\(\[\{\|\-\u2013\u2014:,]+$/, "").trim();
  const openP = (t.match(/\(/g) || []).length;
  const closeP = (t.match(/\)/g) || []).length;
  if (openP > closeP) {
    t = t.replace(/\([^)]*$/, "").trim();
  }
  return { title: t, season, episode };
}

function setPlayerUI(key) {
  selectedPlayer = Object.prototype.hasOwnProperty.call(PLAYER_PACKAGES, key) ? key : "mpvkt";
  pMpvKt.setAttribute("aria-pressed", String(selectedPlayer === "mpvkt"));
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

async function launchStream(stream, opts = {}) {
  await pauseBrowserTabMedia();

  const isPage = Boolean(opts.isPage);
  const referer = isPage ? "" : (stream.referer || (activeTab && activeTab.url ? activeTab.url : ""));
  let origin = isPage ? "" : (stream.origin || "");
  if (!isPage && !origin && referer) {
    try { origin = new URL(referer).origin; } catch {}
  }
  const titleVal = (opts.title !== undefined ? opts.title : titleInput.value).trim();

  const intentUri = buildAndroidIntentUri(stream.url, {
    packageName: PLAYER_PACKAGES[selectedPlayer] || "",
    playerKey: selectedPlayer,
    title: titleVal,
    referer,
    origin
  });

  await saveHistoryEntry({
    url: stream.url,
    mode: isPage ? "page" : "stream",
    referer,
    origin,
    title: titleVal || stream.url
  });

  let triggered = false;
  if (activeTab && activeTab.id && chrome.scripting) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: activeTab.id, allFrames: false },
        func: (uri) => {
          const a = document.createElement("a");
          a.href = uri;
          a.style.display = "none";
          document.documentElement.appendChild(a);
          a.click();
          setTimeout(() => { try { a.remove(); } catch {} }, 600);
        },
        args: [intentUri]
      });
      triggered = true;
    } catch {}
  }

  if (!triggered) {
    try {
      intentLink.href = intentUri;
      intentLink.click();
      triggered = true;
    } catch {}
  }

  if (!triggered) {
    try {
      await chrome.tabs.create({ url: intentUri });
    } catch {}
  }

  showStatus(`Opening in ${PLAYER_LABELS[selectedPlayer]}…`);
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
  siteSubBadge.hidden = !(tabState.subs && tabState.subs.length > 0);

  const label = PLAYER_LABELS[selectedPlayer];
  const hasHttpTab = Boolean(activeTab && activeTab.url && /^https?:\/\//i.test(activeTab.url));
  playPageBtn.disabled = !hasHttpTab;
  playPageFooterBtn.disabled = !hasHttpTab;

  if (all.length === 0) {
    setHeroState("", "Waiting for Video");
    playTopBtn.disabled = true;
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

  playTopBtn.disabled = false;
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

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "row-tap-btn row-tap-btn--play";
    playBtn.setAttribute("aria-label", `Play ${shortHost(s.url)} in ${label}`);
    playBtn.appendChild(ICONS.play());
    playBtn.addEventListener("click", () => launchStream(s));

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
    }
    domStreams = collected;
    if (collected.length > 0) renderStreams();
  } catch {}
}

async function triggerSubtitleDownload(url, suggestedName) {
  const safeName = (suggestedName || "subtitle.srt").replace(/[\\/:*?"<>|]/g, "_");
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

function renderSiteSubsInPicker() {
  siteSubsInPicker.innerHTML = "";
  const subs = tabState.subs || [];
  siteSubsGroup.hidden = subs.length === 0;
  subs.slice(0, 4).forEach((s, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "list-row";

    const main = document.createElement("div");
    main.className = "picker-row-main";

    const ext = /\.vtt(\?|$)/i.test(s.url) ? ".vtt" : ".srt";
    const t = document.createElement("div");
    t.className = "picker-row-title";
    t.textContent = shortHost(s.url);

    const sub = document.createElement("div");
    sub.className = "picker-row-sub";
    sub.textContent = `Site Subtitle #${i + 1} · ${ext}`;

    main.appendChild(t);
    main.appendChild(sub);
    btn.appendChild(main);
    btn.appendChild(ICONS.download());
    btn.addEventListener("click", () => {
      triggerSubtitleDownload(s.url, `site_sub_${i + 1}${ext}`);
    });
    siteSubsInPicker.appendChild(btn);
  });
}

function renderSubPickList() {
  renderSiteSubsInPicker();
  subPickList.innerHTML = "";
  if (!activeMatch && !isKeywordMode) return;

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

  const shown = filtered.slice(0, 40);
  if (shown.length === 0) {
    subSectionLabel.textContent = "Download Subtitle (0)";
    const msg = qFilter
      ? `No subtitles match "${subFilterInput.value.trim()}".`
      : `No ${wanted.join("/")} subtitles found. Turn on All or try Search by Keywords.`;
    subPickList.appendChild(makeEmptyCell("", msg));
    return;
  }
  subSectionLabel.textContent = `Download Subtitle (${shown.length})`;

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

    const extLabel = sub.isZip ? "ZIP" : (sub.isGz ? "GZ" : ".srt");
    const subEl = document.createElement("div");
    subEl.className = "picker-row-sub";
    subEl.textContent = `${sub.source} · ${sub.lang.toUpperCase()} · ${extLabel}`;

    main.appendChild(titleEl);
    main.appendChild(subEl);
    btn.appendChild(main);
    btn.appendChild(ICONS.download());

    btn.addEventListener("click", () => {
      const base = (activeMatch ? activeMatch.name : (titleInput.value.trim() || "sub")).replace(/\s+/g, "_");
      const ext = sub.isZip ? ".zip" : (sub.isGz ? ".srt.gz" : ".srt");
      triggerSubtitleDownload(sub.url, `${base}_${sub.lang}_${idx + 1}${ext}`);
    });
    subPickList.appendChild(btn);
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
      .map((s) => ({
        source: "OS-v3", lang: (s.lang || "und").toLowerCase(), lang2: "",
        name: `ID ${s.id}`, downloads: 0, url: s.url, isZip: false, isGz: false, priority: 0
      }));
  } catch { return []; }
}

async function fetchGestdown(showName, sNum, eNum, lang3) {
  try {
    const lang2 = LANG2_MAP[lang3] || "en";
    const sr = await fetch(`https://api.gestdown.info/shows/search/${encodeURIComponent(showName)}`);
    if (!sr.ok) return [];
    const sd = await sr.json();
    const show = sd && Array.isArray(sd.shows) && sd.shows[0];
    if (!show || !show.id) return [];
    const gr = await fetch(`https://api.gestdown.info/subtitles/get/${show.id}/${sNum}/${eNum}/${lang2}`);
    if (!gr.ok) return [];
    const gd = await gr.json();
    return (Array.isArray(gd.matchingSubtitles) ? gd.matchingSubtitles : [])
      .filter((s) => s && s.subtitleId)
      .map((s) => ({
        source: "Addic7ed", lang: lang3, lang2,
        name: s.version || s.release || show.name,
        downloads: parseInt(s.downloadCount, 10) || 0,
        url: `https://api.gestdown.info/subtitles/download/${s.subtitleId}`,
        isZip: false, isGz: false, priority: 0
      }));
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
      .map((s) => ({
        source: "OS", lang: (s.SubLanguageID || "und").toLowerCase(),
        lang2: (s.ISO639 || "").toLowerCase(),
        name: s.SubFileName || s.MovieReleaseName || `ID ${s.IDSubtitleFile}`,
        downloads: parseInt(s.SubDownloadsCnt, 10) || 0,
        url: s.SubDownloadLink, isZip: false, isGz: true, priority: 2
      }));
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
        const rl = lm[1].trim().toLowerCase();
        let l3 = "";
        if (rl === "bengali" || rl === "bangla") l3 = "ben";
        else if (rl === "english") l3 = "eng";
        else if (rl === "hindi") l3 = "hin";
        else if (rl === "spanish") l3 = "spa";
        else if (rl === "arabic") l3 = "ara";
        else if (rl === "japanese") l3 = "jpn";
        else if (rl === "korean") l3 = "kor";
        else if (rl === "french") l3 = "fre";
        else if (!includeAll) continue;
        else l3 = rl.slice(0, 3);
        if (!includeAll && !wantLangs.includes(l3)) continue;
        const slug = hm[1];
        const rm = row.match(/rating-cell[^>]*>\s*<span[^>]*>\s*(-?\d+)\s*</i);
        const relMatch = row.match(/<a[^>]*href="\/subtitles\/[^"]+"[^>]*>([\s\S]*?)<\/a>/i);
        const rawName = relMatch ? relMatch[1].replace(/<[^>]+>/g, " ").replace(/^\s*subtitle\s*/i, "").replace(/\s+/g, " ").trim() : slug;
        out.push({
          source: name, lang: l3, lang2: LANG2_MAP[l3] || "",
          name: rawName || slug, downloads: rm ? parseInt(rm[1], 10) : 0,
          url: `${zipPrefix}${slug}.zip`, isZip: true, isGz: false, priority: 1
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
    const rev = { en: "eng", bn: "ben", hi: "hin", es: "spa", ar: "ara", ja: "jpn", ko: "kor", fr: "fre" };
    return (Array.isArray(data.subtitles) ? data.subtitles : [])
      .filter((s) => s && s.url)
      .slice(0, 20)
      .map((s) => {
        const l2 = (s.language || "en").toLowerCase().slice(0, 2);
        return {
          source: "SubDL", lang: rev[l2] || l2, lang2: l2,
          name: s.release_name || s.name || "SubDL",
          downloads: 0,
          url: /^https?:\/\//i.test(s.url) ? s.url : `https://dl.subdl.com${s.url}`,
          isZip: true, isGz: false, priority: 1
        };
      });
  } catch { return []; }
}

async function fetchSubsForMatch(match) {
  const mySeq = ++subSeq;
  activeMatch = match;
  isKeywordMode = false;
  subFilterInput.value = "";
  subFilterInput.hidden = true;
  subSection.hidden = false;
  subSectionLabel.textContent = "Download Subtitle";
  subPickList.innerHTML = "";
  subPickList.appendChild(makeEmptyCell("", "Searching subtitle providers…"));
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
      if (match.type === "series") tasks.push(fetchGestdown(match.name, sNum, eNum, l));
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
  const seen = new Set();
  cachedMatchSubs = merged.filter((x) => {
    if (seen.has(x.url)) return false;
    seen.add(x.url);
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
  renderSiteSubsInPicker();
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
  matchList.appendChild(makeEmptyCell("", "Searching IMDb, Cinemeta, and TVMaze…"));

  const sVal = parseInt(seasonInput.value, 10);
  const eVal = parseInt(episodeInput.value, 10);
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

    const pb = document.createElement("button");
    pb.type = "button";
    pb.className = "row-tap-btn row-tap-btn--play";
    pb.setAttribute("aria-label", `Play ${h.title || "video"}`);
    pb.appendChild(ICONS.play());
    pb.addEventListener("click", () => {
      showView("home");
      launchStream(
        { url: h.url, referer: h.referer || "", origin: h.origin || "" },
        { isPage: h.mode === "page", title: h.title || "" }
      );
    });

    row.appendChild(info);
    row.appendChild(pb);
    historyList.appendChild(row);
  });
}

function openPickerView() {
  pickerTitleInput.value = titleInput.value;
  pickerSeasonInput.value = seasonInput.value;
  pickerEpisodeInput.value = episodeInput.value;
  showView("picker");
  searchMatches();
}

function handleEpisodeChange() {
  if (activeMatch && activeMatch.type === "series" && currentView === "picker") {
    fetchSubsForMatch(activeMatch);
  }
}

async function init() {
  const prefs = await chrome.storage.local.get({
    player: "mpvkt",
    sortMode: "best",
    subLang: "dual",
    autoPause: true,
    subdlKey: ""
  });
  subLangSel.value = prefs.subLang;
  autoPauseEnabled = Boolean(prefs.autoPause);
  setSwitch(autoPauseSwitch, autoPauseEnabled);
  subdlKeyInput.value = prefs.subdlKey || "";
  setSortUI(prefs.sortMode);
  setPlayerUI(prefs.player);

  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = tabs && tabs[0] ? tabs[0] : null;
  if (!activeTab) return;

  const parsed = parseTabTitle(activeTab.title || "");
  titleInput.value = parsed.title;
  titleInput.title = parsed.title;
  if (parsed.season) seasonInput.value = parsed.season;
  if (parsed.episode) episodeInput.value = parsed.episode;

  const key = `tab_${activeTab.id}`;
  const data = await chrome.storage.session.get(key);
  tabState = data[key] || { streams: [], subs: [] };
  renderStreams();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "session" && changes[key]) {
      tabState = changes[key].newValue || { streams: [], subs: [] };
      renderStreams();
    }
  });

  scanDomVideos();
}

// Navigation Listeners
subsBtn.addEventListener("click", openPickerView);
settingsBtn.addEventListener("click", () => showView("settings"));
historyBtn.addEventListener("click", () => {
  showView("history");
  renderHistory();
});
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
    if (input === seasonInput) syncEpisodeValue(seasonInput, pickerSeasonInput);
    else if (input === episodeInput) syncEpisodeValue(episodeInput, pickerEpisodeInput);
    else if (input === pickerSeasonInput) syncEpisodeValue(pickerSeasonInput, seasonInput);
    else if (input === pickerEpisodeInput) syncEpisodeValue(pickerEpisodeInput, episodeInput);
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
  if (currentView === "picker") {
    if (isKeywordMode) searchKeywordSubtitles();
    else if (activeMatch) fetchSubsForMatch(activeMatch);
  }
});

subdlKeyInput.addEventListener("input", () => chrome.storage.local.set({ subdlKey: subdlKeyInput.value.trim() }));

// Player, Sort, History & Playback Actions
pMpvKt.addEventListener("click", () => { setPlayerUI("mpvkt"); chrome.storage.local.set({ player: "mpvkt" }); });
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
    renderStreams();
    showStatus("Cleared streams.");
  });
});

clearHistoryBtn.addEventListener("click", async () => {
  await chrome.storage.local.set({ watchHistory: [] });
  renderHistory();
  showStatus("Cleared recent videos.");
});

keywordSubBtn.addEventListener("click", searchKeywordSubtitles);
subFilterInput.addEventListener("input", renderSubPickList);

playTopBtn.addEventListener("click", () => {
  const top = getTopStream();
  if (top) launchStream(top);
});

const openCurrentPage = () => {
  if (activeTab && activeTab.url && /^https?:\/\//i.test(activeTab.url)) {
    launchStream({ url: activeTab.url, referer: "", origin: "" }, { isPage: true });
  }
};
playPageBtn.addEventListener("click", openCurrentPage);
playPageFooterBtn.addEventListener("click", openCurrentPage);

init();
