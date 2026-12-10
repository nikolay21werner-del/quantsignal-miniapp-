"use client";

import { useCallback, useEffect, useState } from "react";
import type { Holding } from "./types";

const STORAGE_KEY = "qs_portfolio_v1";

const DEFAULT_HOLDINGS: Holding[] = [
  { coinId: "bitcoin", units: 0.0425 },
  { coinId: "ethereum", units: 1.8 },
  { coinId: "solana", units: 22 },
  { coinId: "chainlink", units: 140 },
];

function readStorage(): Holding[] {
  if (typeof window === "undefined") return DEFAULT_HOLDINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_HOLDINGS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as Holding[];
  } catch {
    /* ignore */
  }
  return DEFAULT_HOLDINGS;
}

function writeStorage(items: Holding[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* ignore quota */
  }
}

export function usePortfolio() {
  const [holdings, setHoldings] = useState<Holding[]>(DEFAULT_HOLDINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setHoldings(readStorage());
    setReady(true);
  }, []);

  const setUnits = useCallback((coinId: string, units: number) => {
    setHoldings((prev) => {
      const next = prev.filter((h) => h.coinId !== coinId);
      if (units > 0) next.push({ coinId, units });
      writeStorage(next);
      return next;
    });
  }, []);

  const addUnits = useCallback((coinId: string, delta: number) => {
    setHoldings((prev) => {
      const existing = prev.find((h) => h.coinId === coinId);
      const current = existing?.units ?? 0;
      const units = Math.max(0, +(current + delta).toFixed(8));
      const next = prev.filter((h) => h.coinId !== coinId);
      if (units > 0) next.push({ coinId, units });
      writeStorage(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setHoldings(DEFAULT_HOLDINGS);
    writeStorage(DEFAULT_HOLDINGS);
  }, []);

  return { holdings, ready, setUnits, addUnits, reset };
}
