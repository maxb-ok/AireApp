import { useCallback, useEffect, useState } from 'react';
import { OverlayApp, type PreviewShot } from './OverlayApp';
import { loadPrefs, savePrefs, type Prefs } from '../storage/prefs';

export function OverlayRoot({
  onClose,
  fallback,
  previewShot,
}: {
  onClose: () => void;
  fallback?: boolean;
  previewShot?: PreviewShot;
}) {
  const [prefs, setPrefs] = useState<Prefs | null>(null);

  useEffect(() => {
    void loadPrefs().then((next) => {
      setPrefs(next);
      void chrome.runtime?.sendMessage?.({ type: 'AIRE_REMINDER', on: next.reminder });
    });
  }, []);

  const onPrefs = useCallback((patch: Partial<Prefs>) => {
    setPrefs((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      void savePrefs(patch);
      return next;
    });
  }, []);

  if (!prefs) return null;
  return (
    <OverlayApp
      prefs={prefs}
      onPrefs={onPrefs}
      onClose={onClose}
      fallback={fallback}
      previewShot={previewShot}
    />
  );
}
