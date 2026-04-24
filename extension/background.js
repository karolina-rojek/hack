importScripts("gifts.js");

const COMMUNICATION_SITES = [
  "discord.com",
  "slack.com",
  "teams.microsoft.com",
  "web.whatsapp.com",
  "web.telegram.org",
  "messenger.com",
  "signal.me",
  "meet.google.com",
  "zoom.us",
  "skype.com",
  "github.com",
  "gitlab.com",
  "chat.openai.com",
  "replit.com",
  "codesandbox.io",
  "stackblitz.com",
  "codepen.io",
  "figma.com",
  "linear.app",
  "notion.so",
  "jira.atlassian.com",
  "trello.com",
];

const DAILY_LIMIT_MS = 5 * 60 * 60 * 1000; // 5 hours
const REMINDER_INTERVAL_MIN = 30;

function isCommunicationSite(url) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    return COMMUNICATION_SITES.some(
      (site) => hostname === site || hostname.endsWith("." + site)
    );
  } catch {
    return false;
  }
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function getUsageData() {
  const data = await chrome.storage.local.get(["usageData", "sessionStart", "isBlocked"]);
  const today = getTodayKey();
  const usageData = data.usageData || {};
  if (!usageData[today]) usageData[today] = { totalMs: 0 };
  return {
    usageData,
    today,
    sessionStart: data.sessionStart || null,
    isBlocked: data.isBlocked || false,
  };
}

async function startSession(url) {
  const { usageData, today, isBlocked } = await getUsageData();
  if (isBlocked) return;
  if (!isCommunicationSite(url)) return;

  await chrome.storage.local.set({
    sessionStart: Date.now(),
    currentSite: url,
  });
}

async function stopSession() {
  const { usageData, today, sessionStart } = await getUsageData();
  if (!sessionStart) return;

  const elapsed = Date.now() - sessionStart;
  usageData[today].totalMs = (usageData[today].totalMs || 0) + elapsed;

  await chrome.storage.local.set({
    usageData,
    sessionStart: null,
    currentSite: null,
  });

  await checkAndEnforceLimit(usageData[today].totalMs);
}

async function checkAndEnforceLimit(totalMs) {
  if (totalMs >= DAILY_LIMIT_MS) {
    await chrome.storage.local.set({ isBlocked: true });
    notifyBlocked();
    await blockAllCommunicationTabs();
  }
}

async function blockAllCommunicationTabs() {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.url && isCommunicationSite(tab.url)) {
      await chrome.tabs.update(tab.id, {
        url: chrome.runtime.getURL("blocked.html"),
      });
    }
  }
}

function notifyBlocked() {
  const suggestion = getRandomGift();
  chrome.notifications.create("blocked-" + Date.now(), {
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: "⛔ Koniec czasu na aplikacje! Twoja żona czeka!",
    message: `Spędziłeś dziś już 5 godzin na projektach. Czas na żonę!\n💝 Pomysł na prezent: ${suggestion.gift}`,
    priority: 2,
  });
}

function notifyReminder() {
  const suggestions = getMultipleGifts(2);
  const giftText = suggestions.map((s) => `• ${s.gift}`).join("\n");
  chrome.notifications.create("reminder-" + Date.now(), {
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: "💍 Hej! A co z żoną?",
    message: `Pamiętaj o żonie!\n\nPomysły na pojednanie:\n${giftText}`,
    priority: 1,
  });
}

async function tick() {
  const { usageData, today, sessionStart, isBlocked } = await getUsageData();
  if (isBlocked) return;

  let currentTotal = usageData[today].totalMs || 0;
  if (sessionStart) {
    currentTotal += Date.now() - sessionStart;
  }

  await checkAndEnforceLimit(currentTotal);
}

async function resetDailyIfNeeded() {
  const { usageData } = await getUsageData();
  const today = getTodayKey();
  const keys = Object.keys(usageData);

  // Keep only last 7 days
  const toDelete = keys.filter((k) => k < today).sort().slice(0, -6);
  for (const k of toDelete) delete usageData[k];

  // Reset block if it's a new day
  const lastBlockedDay = (await chrome.storage.local.get("lastBlockedDay")).lastBlockedDay;
  if (lastBlockedDay !== today) {
    await chrome.storage.local.set({
      isBlocked: false,
      usageData,
      lastBlockedDay: today,
    });
  }
}

// ---- Tab / Navigation listeners ----

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await stopSession();
  const tab = await chrome.tabs.get(activeInfo.tabId);
  if (tab.url) await startSession(tab.url);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.active) {
    await stopSession();
    if (tab.url) await startSession(tab.url);
  }
});

chrome.tabs.onRemoved.addListener(async () => {
  await stopSession();
});

// Check if new tab navigates to a comm site while blocked
chrome.webNavigation && chrome.webNavigation.onCommitted &&
  chrome.webNavigation.onCommitted.addListener(async (details) => {
    if (details.frameId !== 0) return;
    const { isBlocked } = await getUsageData();
    if (isBlocked && isCommunicationSite(details.url)) {
      await chrome.tabs.update(details.tabId, {
        url: chrome.runtime.getURL("blocked.html"),
      });
    }
  });

// ---- Alarms ----

chrome.alarms.create("tick", { periodInMinutes: 1 });
chrome.alarms.create("reminder", { periodInMinutes: REMINDER_INTERVAL_MIN });
chrome.alarms.create("dailyReset", { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "tick") await tick();
  if (alarm.name === "reminder") {
    const { isBlocked } = await getUsageData();
    if (!isBlocked) notifyReminder();
  }
  if (alarm.name === "dailyReset") await resetDailyIfNeeded();
});

// ---- Messages from popup / content ----

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "GET_STATUS") {
    getUsageData().then(async ({ usageData, today, sessionStart, isBlocked }) => {
      let currentTotal = usageData[today].totalMs || 0;
      if (sessionStart) currentTotal += Date.now() - sessionStart;
      sendResponse({
        totalMs: currentTotal,
        limitMs: DAILY_LIMIT_MS,
        isBlocked,
        remaining: Math.max(0, DAILY_LIMIT_MS - currentTotal),
        gifts: getMultipleGifts(3),
      });
    });
    return true;
  }

  if (message.type === "GET_GIFTS") {
    sendResponse({ gifts: getMultipleGifts(3) });
    return true;
  }

  if (message.type === "RESET_TODAY") {
    (async () => {
      const { usageData } = await getUsageData();
      const today = getTodayKey();
      usageData[today] = { totalMs: 0 };
      await chrome.storage.local.set({
        usageData,
        isBlocked: false,
        sessionStart: null,
      });
      sendResponse({ ok: true });
    })();
    return true;
  }
});

// Init
resetDailyIfNeeded();
