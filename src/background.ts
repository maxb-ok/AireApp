import overlayScript from './overlay/inject?script';
import { loadPrefs } from './storage/prefs';

function scriptFile(path: string): string {
  return path.replace(/^\//, '');
}

const BLOCKED = [
  /^chrome:\/\//i,
  /^chrome-extension:\/\//i,
  /^edge:\/\//i,
  /^about:/i,
  /^https:\/\/chrome\.google\.com\/webstore/i,
  /^https:\/\/chromewebstore\.google\.com/i,
];

const REMINDER_ALARM = 'aire-reminder';
const REMINDER_MINUTES = 120;

let lastToggleAt = 0;

function breatheUrl(): string {
  return chrome.runtime.getURL('src/breathe.html');
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function openFallback(): Promise<void> {
  const url = breatheUrl();
  await chrome.tabs.create({ url });
}

async function sendToggle(tabId: number): Promise<boolean> {
  try {
    const res = await chrome.tabs.sendMessage(tabId, { type: 'AIRE_TOGGLE' });
    return Boolean(res && res.ok);
  } catch {
    return false;
  }
}

async function toggle(tab: chrome.tabs.Tab): Promise<void> {
  const now = Date.now();
  if (now - lastToggleAt < 320) return;
  lastToggleAt = now;

  if (!tab.id) {
    await openFallback();
    return;
  }

  const url = tab.url ?? '';
  if (!url || BLOCKED.some((re) => re.test(url))) {
    await openFallback();
    return;
  }

  if (await sendToggle(tab.id)) return;

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: [scriptFile(overlayScript)],
    });
  } catch (error) {
    console.error('Aire: inject failed', error);
    await openFallback();
    return;
  }

  for (let i = 0; i < 12; i++) {
    await delay(40);
    if (await sendToggle(tab.id)) return;
  }

  await openFallback();
}

async function setReminder(on: boolean): Promise<void> {
  await chrome.alarms.clear(REMINDER_ALARM);
  if (!on) return;
  await chrome.alarms.create(REMINDER_ALARM, {
    delayInMinutes: REMINDER_MINUTES,
    periodInMinutes: REMINDER_MINUTES,
  });
}

async function restoreReminder(): Promise<void> {
  const prefs = await loadPrefs();
  await setReminder(prefs.reminder);
}

async function showReminder(): Promise<void> {
  const prefs = await loadPrefs();
  const es = prefs.locale === 'es';
  await chrome.notifications.create('aire-reminder', {
    type: 'basic',
    iconUrl: chrome.runtime.getURL('icons/icon128.png'),
    title: 'Aire',
    message: es ? 'Unos minutos para respirar.' : 'A few minutes to breathe.',
  });
}

chrome.action.onClicked.addListener((tab) => {
  void toggle(tab);
});

chrome.runtime.onInstalled.addListener(() => {
  void restoreReminder();
});

chrome.runtime.onStartup.addListener(() => {
  void restoreReminder();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'AIRE_HOTKEY') {
    const tab = sender.tab;
    if (tab) void toggle(tab);
    else {
      void chrome.tabs.query({ active: true, lastFocusedWindow: true }).then((tabs) => {
        const active = tabs[0];
        if (active) void toggle(active);
        else void openFallback();
      });
    }
    sendResponse({ ok: true });
    return true;
  }
  if (message?.type === 'AIRE_REMINDER') {
    void setReminder(Boolean(message.on)).then(() => sendResponse({ ok: true }));
    return true;
  }
  return false;
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== REMINDER_ALARM) return;
  void showReminder();
});

chrome.notifications.onClicked.addListener((id) => {
  if (id !== 'aire-reminder') return;
  void chrome.notifications.clear(id);
  void chrome.tabs.query({ active: true, lastFocusedWindow: true }).then((tabs) => {
    const tab = tabs[0];
    if (tab) void toggle(tab);
    else void openFallback();
  });
});
