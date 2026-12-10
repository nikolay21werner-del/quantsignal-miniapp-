"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Coin } from "./types";

type State = {
  coins: Coin[];
  loading: boolean;
  error: string | null;
  updatedAt: number | null;
};

export function useMarkets(pollMs = 30000) {
  const [state, setState] = useState<State>({
    coins: [],
    loading: true,
    error: null,
    updatedAt: null,
  });
  const mounted = useRef(true);
  const inflight = useRef(false);

  const load = useCallback(async (soft = false) => {
    if (inflight.current) return;
    inflight.current = true;

    if (!soft) {
      setState((s) => ({ ...s, loading: s.coins.length === 0, error: null }));
    }

    try {
      const res = await fetch("/api/markets", { cache: "no-store" });
      const json = await res.json();
      if (!mounted.current) return;

      if (json.ok && Array.isArray(json.coins) && json.coins.length > 0) {
        setState({
          coins: json.coins,
          loading: false,
          error: null,
          updatedAt: json.ts ?? Date.now(),
        });
      } else {
        setState((s) => ({
          ...s,
          loading: false,
          error: s.coins.length ? null : (json.error || "Не удалось загрузить рынок"),
        }));
      }
    } catch (e) {
      if (!mounted.current) return;
      setState((s) => ({
        ...s,
        loading: false,
        error: s.coins.length ? null : "Нет сети. Проверьте соединение.",
      }));
    } finally {
      inflight.current = false;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    load(false);
    const id = setInterval(() => load(true), pollMs);
    return () => {
      mounted.current = false;
      clearInterval(id);
    };
  }, [load, pollMs]);

  return {
    ...state,
    refresh: () => load(false),
    softRefresh: () => load(true),
  };
}
