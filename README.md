# WebTracker Auditor 🕵️‍♂️📊

A real-time, browser privacy auditing extension (Manifest V3) that inspects cookies and intercepts third-party network requests to analyze website tracking behavior.

By auditing outgoing connection signatures against known tracking patterns, the extension exposes what analytics networks, advertising domains, and social media pixels are collecting your data in the background.

---

## 🌟 Key Features

- **Real-Time Network Interception**: Monitors outgoing resource requests dynamically using Chrome's `webRequest` API.
- **Tracker Categorization**: Automatically identifies and groups tracking scripts into specific categories:
  - 📈 **Analytics**: Google Analytics, Google Tag Manager, Hotjar, Mixpanel, Amplitude, Microsoft Clarity, etc.
  - 📣 **Advertising**: DoubleClick, Criteo, AppNexus, AdRoll, Taboola, Outbrain, Amazon Advertising, etc.
  - 👥 **Social Media**: Facebook Pixel, TikTok Pixel, LinkedIn Insight Tag, Pinterest Tag, Snapchat Pixel.
- **Tab-Isolated Tracking**: Keeps data isolated per tab so navigating to a new site clears stats and resets the tracking log for that specific page.
- **Interactive Popup UI**: A sleek, modern user interface displaying the total request counts, identified trackers count, tracker category breakdown, and an expandable list of matching URLs.

---

## 🚀 Installation & Setup

Since this is a developer extension, you can install it directly as an **unpacked extension** in any Chromium-based browser (Chrome, Edge, Brave, Opera, etc.):

1. Clone or download this repository to your local machine.
2. Open your browser and navigate to the Extensions management page:
   - In Chrome/Brave, enter `chrome://extensions/` in the address bar.
3. Enable **Developer mode** by toggling the switch in the top-right corner.
4. Click the **Load unpacked** button in the top-left corner.
5. Select the `webtracker-auditor` directory (the folder containing the `manifest.json` file).
6. The WebTracker Auditor extension will appear in your list.
7. Click the **Extension jigsaw icon** in your browser toolbar and pin **WebTracker Auditor** for easy access.

---

## 🔬 Architecture & How It Works

The extension is designed around Chrome's modern Manifest V3 architecture:

- **`manifest.json`**: Configures permissions (`webRequest`, `cookies`, `activeTab`, `storage`, and host permissions for `<all_urls>`) and registers the background script.
- **`background.js`**: Operates as a background service worker. It listens to the `chrome.webRequest.onBeforeRequest` event, intercepts outgoing URLs, matches them using the tracker database, and caches statistics on a per-tab basis.
- **`trackers.js`**: Contains a curated signature library and pattern-matching logic to identify known analytics, advertising, and social media trackers.
- **`popup.html` / `popup.js` / `popup.css`**: Renders the frontend popup dashboard. When clicked, it queries the background service worker for the active tab's telemetry data and displays it dynamically.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
