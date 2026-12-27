// Dev-only service worker (added to the manifest only by
// createManifest('serve') in vite.config.ts): reload open YouTube tabs
// whenever the extension reloads so the updated content script is
// re-injected automatically.
self.addEventListener('activate', () => {
  chrome.tabs.query({ url: 'https://www.youtube.com/*' }).then((tabs) => {
    for (const tab of tabs) {
      if (tab.id !== undefined) chrome.tabs.reload(tab.id);
    }
  });
});
