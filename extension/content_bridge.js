(() => {
  if (window.__wepSubBridgeInstalled) return;
  window.__wepSubBridgeInstalled = true;

  const MSG_TAG = "__wep_site_subs_v1";

  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data[MSG_TAG] !== true || !Array.isArray(data.subs) || data.subs.length === 0) return;

    try {
      chrome.runtime.sendMessage({
        action: "recordSiteSubs",
        subs: data.subs,
        frameUrl: typeof data.frameUrl === "string" ? data.frameUrl : location.href
      }).catch(() => {});
    } catch {}
  });
})();
