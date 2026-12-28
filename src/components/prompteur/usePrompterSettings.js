import { useEffect, useState } from 'react';

const STORAGE_KEY = 'squadia-prompteur';

export const DEFAULT_SETTINGS = {
  fontSize: 30,    // px
  wpm: 130,        // vitesse, en mots par minute
  mirror: false,   // texte retourné, pour une vitre de prompteur
  countdown: true, // 3-2-1 avant de commencer
};

const load = () => {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

// Réglages gardés sur l'appareil d'une séance à l'autre
export function usePrompterSettings() {
  const [settings, setSettings] = useState(load);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* navigation privée */ }
  }, [settings]);
  const update = (patch) => setSettings((current) => ({ ...current, ...patch }));
  return [settings, update];
}
