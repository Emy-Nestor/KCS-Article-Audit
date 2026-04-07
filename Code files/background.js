console.log("KCS background starting (v0.9.0)");

chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["contentScript.js"] });
  } catch (e) {
    console.error("executeScript failed:", e);
  }

  function trySendWithRetry(tabId, message, attempts = 12, delayMs = 150) {
    return new Promise((resolve) => {
      let tries = 0;
      const attempt = () => {
        tries++;
        chrome.tabs.sendMessage(tabId, message, (resp) => {
          if (!chrome.runtime.lastError) {
            resolve({ ok: true, resp });
            return;
          }
          if (tries >= attempts) {
            resolve({ ok: false, error: chrome.runtime.lastError?.message || "unknown" });
            return;
          }
          setTimeout(attempt, delayMs);
        });
      };
      attempt();
    });
  }

  const res = await trySendWithRetry(tab.id, { type: "KCS_OPEN_AND_SCAN" }, 12, 150);
  if (!res.ok) console.error("KCS_OPEN_AND_SCAN failed:", res.error);
});
