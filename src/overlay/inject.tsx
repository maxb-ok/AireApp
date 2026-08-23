import { createRoot, type Root } from 'react-dom/client';
import css from './overlay.css?inline';
import { OverlayRoot } from './OverlayRoot';
import { startAmbient, stopAmbient } from '../sound/ambient';

const HOST_ID = 'aire-extension-host';
const VEIL_ID = 'aire-page-veil';
const SLIDE_MS = 360;

const HOST_STYLE = [
  'display:block !important',
  'position:fixed !important',
  'top:16px !important',
  'right:16px !important',
  'left:auto !important',
  'bottom:auto !important',
  'width:420px !important',
  'height:700px !important',
  'max-width:calc(100vw - 24px) !important',
  'max-height:calc(100vh - 32px) !important',
  'margin:0 !important',
  'padding:0 !important',
  'border:none !important',
  'border-radius:20px !important',
  'z-index:2147483647 !important',
  'visibility:visible !important',
  'pointer-events:auto !important',
  'overflow:hidden !important',
  'background:transparent !important',
  'box-shadow:0 24px 80px rgba(0,0,0,0.5) !important',
].join(';');

const VEIL_STYLE = [
  'display:block !important',
  'position:fixed !important',
  'inset:0 !important',
  'width:100% !important',
  'height:100% !important',
  'margin:0 !important',
  'padding:0 !important',
  'border:none !important',
  'z-index:2147483646 !important',
  'background:linear-gradient(180deg, rgba(6,7,14,0.22) 0%, rgba(6,7,14,0.38) 100%) !important',
  'backdrop-filter:blur(7px) saturate(70%) !important',
  '-webkit-backdrop-filter:blur(7px) saturate(70%) !important',
  'opacity:0 !important',
  'pointer-events:none !important',
  'transition:opacity 3s cubic-bezier(0.22, 1, 0.36, 1) !important',
].join(';');

type Bridge = { toggle: () => void; destroy: () => void; setVeil: (on: boolean, ms?: number) => void };

declare global {
  interface Window {
    __AIRE__?: Bridge;
    __AIRE_LISTENING__?: boolean;
    __AIRE_HOTKEY__?: boolean;
  }
}

let lastToggleAt = 0;

function destroy(): void {
  window.__AIRE__?.destroy();
}

function isTyping(e: KeyboardEvent): boolean {
  return e.composedPath().some((node) => {
    if (!(node instanceof HTMLElement)) return false;
    const tag = node.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return node.isContentEditable;
  });
}

function boot(): void {
  const now = Date.now();
  if (now - lastToggleAt < 280) return;
  lastToggleAt = now;

  const existing = document.getElementById(HOST_ID);
  if (existing && window.__AIRE__) {
    window.__AIRE__.toggle();
    return;
  }

  existing?.remove();
  document.getElementById(VEIL_ID)?.remove();

  const veil = document.createElement('div');
  veil.id = VEIL_ID;
  veil.setAttribute('style', VEIL_STYLE);

  const host = document.createElement('div');
  host.id = HOST_ID;
  host.setAttribute('style', HOST_STYLE);

  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = css;
  const mount = document.createElement('div');
  mount.setAttribute('style', 'display:block;width:100%;height:100%;position:relative;');
  shadow.append(style, mount);

  const parent = document.documentElement ?? document.body;
  host.classList.add('aire-enter');
  parent.append(veil, host);

  const setVeil = (on: boolean, ms = 700) => {
    veil.style.setProperty('transition', `opacity ${Math.max(0, ms)}ms cubic-bezier(0.22, 1, 0.36, 1)`, 'important');
    veil.style.setProperty('opacity', on ? '1' : '0', 'important');
    veil.style.setProperty('pointer-events', on ? 'auto' : 'none', 'important');
  };

  let root: Root | null = createRoot(mount);
  let generation = 0;
  const renderApp = () => {
    generation += 1;
    root?.render(<OverlayRoot key={generation} onClose={destroy} />);
  };
  renderApp();
  void startAmbient('idle');

  let leaving = false;
  let leaveTimer: number | null = null;

  const clearLeaveTimer = () => {
    if (leaveTimer == null) return;
    window.clearTimeout(leaveTimer);
    leaveTimer = null;
  };

  const enter = () => {
    clearLeaveTimer();
    leaving = false;
    host.classList.remove('aire-leaving');
    host.style.setProperty('display', 'block', 'important');
    host.style.setProperty('pointer-events', 'auto', 'important');
    host.classList.remove('aire-enter');
    void host.offsetWidth;
    host.classList.add('aire-enter');
    renderApp();
    void startAmbient('idle');
  };

  const leave = (then: () => void) => {
    if (leaving) return;
    leaving = true;
    setVeil(false, 500);
    stopAmbient();
    host.classList.remove('aire-enter');
    host.classList.add('aire-leaving');
    host.style.setProperty('pointer-events', 'none', 'important');
    leaveTimer = window.setTimeout(() => {
      leaveTimer = null;
      then();
    }, SLIDE_MS);
  };

  window.__AIRE__ = {
    setVeil,
    toggle: () => {
      const hidden = host.style.display === 'none';
      if (hidden || leaving) {
        enter();
        return;
      }
      leave(() => {
        host.style.setProperty('display', 'none', 'important');
        host.classList.remove('aire-leaving');
        leaving = false;
      });
    },
    destroy: () => {
      leave(() => {
        root?.unmount();
        root = null;
        host.remove();
        veil.remove();
        window.__AIRE__ = undefined;
      });
    },
  };
}

if (!window.__AIRE_LISTENING__) {
  window.__AIRE_LISTENING__ = true;
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'AIRE_TOGGLE') {
      boot();
      sendResponse({ ok: true });
      return true;
    }
    if (message?.type === 'AIRE_CLOSE') {
      destroy();
      sendResponse({ ok: true });
      return true;
    }
    return false;
  });
}

if (!window.__AIRE_HOTKEY__) {
  window.__AIRE_HOTKEY__ = true;
  window.addEventListener(
    'keydown',
    (e) => {
      const combo = (e.metaKey || e.ctrlKey) && e.shiftKey && !e.altKey;
      if (!combo || e.repeat) return;
      if (e.code !== 'KeyA' && e.key.toLowerCase() !== 'a') return;
      if (isTyping(e)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      boot();
    },
    true,
  );
}
