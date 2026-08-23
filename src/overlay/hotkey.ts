import { isOpenShortcut, isTyping } from './shortcut';

window.addEventListener(
  'keydown',
  (e) => {
    if (!isOpenShortcut(e) || isTyping(e)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    void import('./inject').then((mod) => mod.openAire());
  },
  true,
);
