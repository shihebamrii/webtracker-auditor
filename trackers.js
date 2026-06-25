// Known Tracker Signatures and Patterns

export const trackerList = [
  // Analytics
  { domain: 'google-analytics.com', name: 'Google Analytics', category: 'Analytics' },
  { domain: 'googletagmanager.com', name: 'Google Tag Manager', category: 'Analytics' },
  { domain: 'hotjar.com', name: 'Hotjar', category: 'Analytics' },
  { domain: 'mixpanel.com', name: 'Mixpanel', category: 'Analytics' },
  { domain: 'amplitude.com', name: 'Amplitude', category: 'Analytics' },
  { domain: 'segment.io', name: 'Segment', category: 'Analytics' },
  { domain: 'optimizely.com', name: 'Optimizely', category: 'Analytics' },
  { domain: 'yandex.ru/metrika', name: 'Yandex Metrica', category: 'Analytics' },
  { domain: 'crazyegg.com', name: 'Crazy Egg', category: 'Analytics' },
  { domain: 'clarity.ms', name: 'Microsoft Clarity', category: 'Analytics' },

  // Advertising
  { domain: 'doubleclick.net', name: 'Google DoubleClick', category: 'Advertising' },
  { domain: 'googleadservices.com', name: 'Google AdServices', category: 'Advertising' },
  { domain: 'criteo.com', name: 'Criteo', category: 'Advertising' },
  { domain: 'adnxs.com', name: 'AppNexus', category: 'Advertising' },
  { domain: 'adroll.com', name: 'AdRoll', category: 'Advertising' },
  { domain: 'rubiconproject.com', name: 'Rubicon Project', category: 'Advertising' },
  { domain: 'pubmatic.com', name: 'PubMatic', category: 'Advertising' },
  { domain: 'taboola.com', name: 'Taboola', category: 'Advertising' },
  { domain: 'outbrain.com', name: 'Outbrain', category: 'Advertising' },
  { domain: 'amazon-adsystem.com', name: 'Amazon Advertising', category: 'Advertising' },
  { domain: 'scorecardresearch.com', name: 'Scorecard Research', category: 'Advertising' },
  { domain: 'ads-twitter.com', name: 'Twitter/X Ads', category: 'Advertising' },

  // Social Media Tracking
  { domain: 'facebook.net', name: 'Facebook Pixel', category: 'Social' },
  { domain: 'facebook.com/tr', name: 'Facebook Tracker', category: 'Social' },
  { domain: 'connect.facebook.net', name: 'Facebook Connect', category: 'Social' },
  { domain: 'snapchat.com', name: 'Snapchat Pixel', category: 'Social' },
  { domain: 'tiktok.com/sdk', name: 'TikTok Pixel', category: 'Social' },
  { domain: 'linkedin.com/insight', name: 'LinkedIn Insight Tag', category: 'Social' },
  { domain: 'pinterest.com/ct.js', name: 'Pinterest Tag', category: 'Social' }
];

export function identifyTracker(url) {
  try {
    const urlObj = new URL(url);
    const host = urlObj.hostname.toLowerCase();
    const path = urlObj.pathname.toLowerCase();
    const fullUrl = url.toLowerCase();

    for (const tracker of trackerList) {
      if (host.includes(tracker.domain) || fullUrl.includes(tracker.domain)) {
        return tracker;
      }
    }
  } catch (e) {
    // Return null on malformed URLs
  }
  return null;
}
