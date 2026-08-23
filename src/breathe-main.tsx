import { createRoot } from 'react-dom/client';
import css from './overlay/overlay.css?inline';
import { OverlayRoot } from './overlay/OverlayRoot';
import type { PreviewShot } from './overlay/OverlayApp';

const shot = new URLSearchParams(location.search).get('shot') as PreviewShot | null;
const SHOTS: PreviewShot[] = ['home', 'options', 'session', 'onboard', 'patterns'];
const previewShot = shot && SHOTS.includes(shot) ? shot : undefined;

if (previewShot) {
  const seed: Record<string, unknown> = {
    locale: 'en',
    patternId: previewShot === 'patterns' ? 'box' : 'calm',
    minutes: 3,
    sound: false,
    reminder: true,
    streak: 4,
    onboarded: previewShot !== 'onboard',
    name: previewShot === 'onboard' ? null : 'Maya',
    soundIsAmbient: true,
  };
  for (const [key, value] of Object.entries(seed)) {
    localStorage.setItem(`aire.${key}`, JSON.stringify(value));
  }
}

const style = document.createElement('style');
style.textContent = `${css}
html, body, #root { margin: 0; height: 100%; background: ${previewShot ? 'transparent' : '#08080B'}; }
#root {
  min-height: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  padding: ${previewShot ? '0' : '16px'};
}
`;
document.head.appendChild(style);

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <OverlayRoot
      fallback={!previewShot}
      previewShot={previewShot}
      onClose={() => window.close()}
    />,
  );
}
