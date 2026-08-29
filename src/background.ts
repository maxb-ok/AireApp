import { loadPrefs } from './storage/prefs';

const REMINDER_ALARM = 'aire-reminder';
const REMINDER_MINUTES = 120;

void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

async function openPanel(windowId?: number): Promise<void> {
  const id = windowId ?? (await chrome.windows.getLastFocused()).id;
  if (id == null) return;
  await chrome.sidePanel.open({ windowId: id });
}

async function closePanel(windowId?: number): Promise<void> {
  const panel = chrome.sidePanel as typeof chrome.sidePanel & {
    close?: (options: { windowId?: number; tabId?: number }) => Promise<void>;
  };
  if (typeof panel.close !== 'function') return;
  try {
    const id = windowId ?? (await chrome.windows.getLastFocused()).id;
    if (id == null) return;
    await panel.close({ windowId: id });
  } catch {
    /* already closed or unsupported */
  }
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

chrome.runtime.onInstalled.addListener(() => {
  void restoreReminder();
});

chrome.runtime.onStartup.addListener(() => {
  void restoreReminder();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'AIRE_REMINDER') {
    void setReminder(Boolean(message.on)).then(() => sendResponse({ ok: true }));
    return true;
  }
  if (message?.type === 'AIRE_CLOSE') {
    void closePanel(sender.tab?.windowId).then(() => sendResponse({ ok: true }));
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
  void openPanel();
});
