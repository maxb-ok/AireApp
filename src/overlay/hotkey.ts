import { isOpenShortcut, isTyping } from './shortcut';

window.addEventListener(
  'keydown',
  (e) => {
    if (!isOpenShortcut(e) || isTyping(e)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    void chrome.runtime.sendMessage({ type: 'AIRE_HOTKEY' });
  },
  true,
);
