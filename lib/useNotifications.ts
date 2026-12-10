"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "qs_notify_v1";

export type NotifySettings = {
  enabled: boolean;
  highConfidence: boolean;
  portfolioAlerts: boolean;
};

const DEFAULT: NotifySettings = {
  enabled: false,
  highConfidence: true,
  portfolioAlerts: true,
};

function read(): NotifySettings {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT;
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT;
  }
}

function write(s: NotifySettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function useNotifications() {
  const [settings, setSettings] = useState<NotifySettings>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSettings(read());
    setReady(true);
  }, []);

  const update = useCallback((patch: Partial<NotifySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      write(next);
      return next;
    });
  }, []);

  return { settings, ready, update };
}
