// Popup Telemetry Controller

document.addEventListener('DOMContentLoaded', async () => {
  // Query active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;

  const siteHostEl = document.getElementById('site-host');
  const trackerCountEl = document.getElementById('tracker-count');
  const cookieCountEl = document.getElementById('cookie-count');
  const firstPartyEl = document.getElementById('cookie-1st-count');
  const thirdPartyEl = document.getElementById('cookie-3rd-count');
  const firstPartyBar = document.getElementById('cookie-bar-1st');
  const thirdPartyBar = document.getElementById('cookie-bar-3rd');
  const trackersListEl = document.getElementById('trackers-list');
  const gradeCircleEl = document.getElementById('grade-circle');
  const privacyGradeEl = document.getElementById('privacy-grade');
  const gradeLabelEl = document.getElementById('grade-label');

  let tabHost = 'unknown';
  try {
    const url = new URL(tab.url);
    tabHost = url.hostname;
    siteHostEl.textContent = tabHost;
  } catch (e) {
    siteHostEl.textContent = 'Local Page';
    showEmptyState('Cannot scan local or restricted Chrome pages.');
    updateGrade(100);
    return;
  }

  // 1. Fetch Trackers from background.js
  let trackersData = null;
  try {
    trackersData = await new Promise((resolve) => {
      chrome.runtime.sendMessage({ action: 'getTabData', tabId: tab.id }, (response) => {
        resolve(response);
      });
    });
  } catch (e) {
    console.error('Failed to communicate with background service worker:', e);
  }

  // 2. Fetch Cookies for active tab
  let firstPartyCount = 0;
  let thirdPartyCount = 0;
  let totalCookies = 0;

  try {
    const cookies = await chrome.cookies.getAll({ url: tab.url });
    totalCookies = cookies.length;
    
    cookies.forEach((cookie) => {
      if (isFirstParty(cookie.domain, tabHost)) {
        firstPartyCount++;
      } else {
        thirdPartyCount++;
      }
    });
  } catch (e) {
    console.error('Failed to retrieve cookies:', e);
  }

  // Update UI Stats
  cookieCountEl.textContent = totalCookies;
  firstPartyEl.textContent = firstPartyCount;
  thirdPartyEl.textContent = thirdPartyCount;

  // Render cookie proportion bar
  if (totalCookies > 0) {
    const fpPct = (firstPartyCount / totalCookies) * 100;
    const tpPct = (thirdPartyCount / totalCookies) * 100;
    firstPartyBar.style.width = `${fpPct}%`;
    thirdPartyBar.style.width = `${tpPct}%`;
  } else {
    firstPartyBar.style.width = '0%';
    thirdPartyBar.style.width = '0%';
  }

  // Render Trackers List
  const trackerCount = trackersData ? Object.keys(trackersData.trackers).length : 0;
  trackerCountEl.textContent = trackersData ? trackersData.totalTrackers : 0;

  if (trackersData && trackerCount > 0) {
    trackersListEl.innerHTML = ''; // Clear empty state
    
    Object.values(trackersData.trackers).forEach((tracker) => {
      const item = document.createElement('div');
      item.className = 'tracker-item';
      
      item.innerHTML = `
        <div class="tracker-info">
          <span class="tracker-name">${tracker.name}</span>
          <span class="tracker-cat">${tracker.category} &bull; ${tracker.domain}</span>
        </div>
        <span class="tracker-hits">${tracker.count} hits</span>
      `;
      trackersListEl.appendChild(item);
    });
  } else {
    showEmptyState('No trackers detected on this site.');
  }

  // Calculate and update Privacy Grade
  const rawScore = calculatePrivacyScore(trackerCount, firstPartyCount, thirdPartyCount);
  updateGrade(rawScore);
});

// Helper to determine if a cookie domain is first-party
function isFirstParty(cookieDomain, tabHost) {
  let cDomain = cookieDomain.toLowerCase();
  // Strip wildcard dot prefix (e.g. .google.com -> google.com)
  if (cDomain.startsWith('.')) {
    cDomain = cDomain.substring(1);
  }
  const tHost = tabHost.toLowerCase();
  return tHost === cDomain || tHost.endsWith('.' + cDomain);
}

// Compute a representative privacy index
function calculatePrivacyScore(trackers, firstParty, thirdParty) {
  let score = 100;
  score -= trackers * 8;       // High penalty for each unique tracker
  score -= thirdParty * 3;     // Medium penalty for third-party cookies
  score -= firstParty * 0.5;   // Very minor penalty for session storage/first-party cookies
  return Math.max(score, 10);  // Cap minimum score to 10%
}

// Render the privacy letter badge
function updateGrade(score) {
  const gradeCircle = document.getElementById('grade-circle');
  const privacyGrade = document.getElementById('privacy-grade');
  const gradeLabel = document.getElementById('grade-label');

  // Clear existing grade colors
  gradeCircle.className = 'grade-circle';

  if (score >= 90) {
    privacyGrade.textContent = 'A';
    gradeCircle.classList.add('grade-a');
    gradeLabel.textContent = 'Excellent';
    gradeLabel.style.color = 'var(--accent)';
  } else if (score >= 75) {
    privacyGrade.textContent = 'B';
    gradeCircle.classList.add('grade-b');
    gradeLabel.textContent = 'Secure';
    gradeLabel.style.color = '#3b82f6';
  } else if (score >= 55) {
    privacyGrade.textContent = 'C';
    gradeCircle.classList.add('grade-c');
    gradeLabel.textContent = 'Moderate';
    gradeLabel.style.color = 'var(--warning)';
  } else if (score >= 35) {
    privacyGrade.textContent = 'D';
    gradeCircle.classList.add('grade-d');
    gradeLabel.textContent = 'Poor';
    gradeLabel.style.color = '#f97316';
  } else {
    privacyGrade.textContent = 'F';
    gradeCircle.classList.add('grade-f');
    gradeLabel.textContent = 'Insecure';
    gradeLabel.style.color = 'var(--danger)';
  }
}

// Render placeholder empty state message
function showEmptyState(msg) {
  const trackersListEl = document.getElementById('trackers-list');
  trackersListEl.innerHTML = `
    <div class="empty-state">
      <span class="shield-icon">🛡️</span>
      <p>${msg}</p>
    </div>
  `;
}
