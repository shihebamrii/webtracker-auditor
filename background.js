import { identifyTracker } from './trackers.js';

// Dictionary mapping tabId -> tracking database
const tabData = {};

// Clean data when tabs are closed
chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabData[tabId];
});

// Intercept outgoing network requests
chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    const { tabId, url, type } = details;
    
    // Ignore internal background processes
    if (tabId < 0) return;

    // If main_frame request, the user has navigated to a new site, so clear old stats
    if (type === 'main_frame') {
      try {
        const urlObj = new URL(url);
        tabData[tabId] = {
          host: urlObj.hostname,
          trackers: {},
          totalRequests: 0,
          totalTrackers: 0
        };
      } catch (e) {
        // Ignore URL parsing errors on broken links
      }
      return;
    }

    // Lazy initialization for sub-resources if main_frame didn't fire (e.g. extension loaded mid-session)
    if (!tabData[tabId]) {
      try {
        tabData[tabId] = {
          host: 'Active Session',
          trackers: {},
          totalRequests: 0,
          totalTrackers: 0
        };
      } catch (e) {
        return;
      }
    }

    tabData[tabId].totalRequests++;

    const tracker = identifyTracker(url);
    if (tracker) {
      tabData[tabId].totalTrackers++;
      
      if (!tabData[tabId].trackers[tracker.name]) {
        tabData[tabId].trackers[tracker.name] = {
          name: tracker.name,
          category: tracker.category,
          domain: tracker.domain,
          count: 0,
          urls: []
        };
      }

      tabData[tabId].trackers[tracker.name].count++;
      if (tabData[tabId].trackers[tracker.name].urls.length < 10) {
        // Cap list to keep storage/messages lightweight
        if (!tabData[tabId].trackers[tracker.name].urls.includes(url)) {
          tabData[tabId].trackers[tracker.name].urls.push(url);
        }
      }
    }
  },
  { urls: ['<all_urls>'] }
);

// Listen to message requests from popup.js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getTabData') {
    const { tabId } = message;
    sendResponse(tabData[tabId] || null);
    return true; // Keep channel open for async response
  }
});
