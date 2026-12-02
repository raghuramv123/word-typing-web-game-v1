import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { useAuth } from './auth.jsx';
import { sound } from './sound';

const DEFAULTS = { musicEnabled: true, soundEnabled: true };
const SettingsContext = createContext(null);
const cacheKey = (username) => `wf_settings_${username}`;

function readCache(username) {
  try {
    const raw = localStorage.getItem(cacheKey(username));
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}

function writeCache(username, value) {
  try {
    localStorage.setItem(cacheKey(username), JSON.stringify(value));
  } catch {
    /* storage unavailable – ignore */
  }
}

/** Loads the logged-in user's audio settings from the server and keeps the sound engine in sync. */
export function SettingsProvider({ children }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);
  const username = user?.username;

  useEffect(() => {
    if (!username) {
      setSettings(DEFAULTS);
      setLoaded(false);
      return undefined;
    }
    let cancelled = false;
    const cached = readCache(username);
    if (cached) {
      setSettings(cached);
      setLoaded(true); // show the last known choice immediately, then confirm with the server
    } else {
      setSettings(DEFAULTS);
      setLoaded(false);
    }
    api
      .getSettings()
      .then((s) => {
        if (cancelled) return;
        const next = { musicEnabled: s.musicEnabled !== false, soundEnabled: s.soundEnabled !== false };
        setSettings(next);
        writeCache(username, next);
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [username]);

  // keep the audio engine in sync (silent while logged out or until the saved choice is known)
  useEffect(() => {
    sound.configure({
      music: !!username && loaded && settings.musicEnabled,
      sound: !!username && loaded && settings.soundEnabled,
    });
  }, [username, loaded, settings]);

  /** Applies a change immediately and saves it to the account. Resolves to an error message or null. */
  const update = async (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    setLoaded(true);
    if (username) writeCache(username, next);
    try {
      await api.saveSettings(next);
      return null;
    } catch (e) {
      return e.message;
    }
  };

  return <SettingsContext.Provider value={{ settings, update }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
