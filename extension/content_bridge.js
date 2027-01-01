(() => {
  if (window.__wepSubBridgeInstalled) return;
  window.__wepSubBridgeInstalled = true;

  const SUB_MSG_TAG = "__wep_site_subs_v1";
  const STREAM_MSG_TAG = "__wep_site_streams_v1";

  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || typeof data !== "object") return;

    if (data[SUB_MSG_TAG] === true && Array.isArray(data.subs) && data.subs.length > 0) {
      try {
        chrome.runtime.sendMessage({
          action: "recordSiteSubs",
          subs: data.subs,
          frameUrl: typeof data.frameUrl === "string" ? data.frameUrl : location.href
        }).catch(() => {});
      } catch {}
      return;
    }

    if (data[STREAM_MSG_TAG] === true && Array.isArray(data.streams) && data.streams.length > 0) {
      try {
        chrome.runtime.sendMessage({
          action: "recordSiteStreams",
          streams: data.streams,
          frameUrl: typeof data.frameUrl === "string" ? data.frameUrl : location.href
        }).catch(() => {});
      } catch {}
    }
  });
})();
