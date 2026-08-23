import { createRoot } from 'react-dom/client';
import css from './overlay/overlay.css?inline';
import { OverlayRoot } from './overlay/OverlayRoot';

const style = document.createElement('style');
style.textContent = `${css}
html, body, #root { margin: 0; height: 100%; background: #08080B; }
#root {
  min-height: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  padding: 16px;
}
`;
document.head.appendChild(style);

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(<OverlayRoot fallback onClose={() => window.close()} />);
}
