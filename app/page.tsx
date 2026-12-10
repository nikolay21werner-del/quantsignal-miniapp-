"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { BrandMark, BrandWord } from "@/components/Brand";
import { BottomNav, type TabKey } from "@/components/BottomNav";
import { MarketsScreen } from "@/components/screens/MarketsScreen";
import { SignalsScreen } from "@/components/screens/SignalsScreen";
import { AIScreen } from "@/components/screens/AIScreen";
import { PortfolioScreen } from "@/components/screens/PortfolioScreen";
import { SettingsScreen } from "@/components/screens/SettingsScreen";
import { PullToRefresh } from "@/components/PullToRefresh";
import { CoinDetail } from "@/components/CoinDetail";
import { useMarkets } from "@/lib/useMarkets";
import { usePortfolio } from "@/lib/usePortfolio";
import { useNotifications } from "@/lib/useNotifications";
import { useTelegram } from "@/components/TelegramProvider";
import { buildSignals } from "@/lib/signals";
import { sendTelegramPush, formatSignalPush } from "@/lib/notifyClient";
import type { Coin } from "@/lib/types";

const NOTIFIED_KEY = "qs_notified_signals";

function readNotified(): Set<string> {
  try {
    const raw = localStorage.getItem(NOTIFIED_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function writeNotified(ids: Set<string>) {
  try {
    const arr = Array.from(ids).slice(-40);
    localStorage.setItem(NOTIFIED_KEY, JSON.stringify(arr));
  } catch {
    /* ignore */
  }
}

export default function Page() {
  const [tab, setTab] = useState<TabKey>("markets");
  const [detail, setDetail] = useState<Coin | null>(null);
  const { coins, loading, error, updatedAt, refresh } = useMarkets();
  const { holdings, setUnits, reset } = usePortfolio();
  const { settings } = useNotifications();
  const { user, haptic } = useTelegram();
  const notifiedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    notifiedRef.current = readNotified();
  }, []);

  useEffect(() => {
    if (!settings.enabled || !settings.highConfidence || !user?.id) return;
    if (!coins.length) return;

    const signals = buildSignals(coins).filter((s) => s.confidence >= 80);
    const pending = signals.filter((s) => !notifiedRef.current.has(s.id));
    if (!pending.length) return;

    (async () => {
      for (const s of pending) {
        const text = formatSignalPush({
          symbol: s.symbol,
          side: s.side,
          confidence: s.confidence,
          entry: +s.entry.toFixed(s.entry < 1 ? 6 : 2),
          target: +s.target.toFixed(s.target < 1 ? 6 : 2),
          stop: +s.stop.toFixed(s.stop < 1 ? 6 : 2),
        });
        const res = await sendTelegramPush(user.id!, text);
        if (res.ok) {
          notifiedRef.current.add(s.id);
        }
      }
      writeNotified(notifiedRef.current);
    })();
  }, [coins, settings.enabled, settings.highConfidence, user?.id]);

  const onRefresh = useCallback(async () => {
    haptic("medium");
    await refresh();
  }, [refresh, haptic]);

  return (
    <div
      className="mx-auto flex w-full max-w-md flex-col bg-bg-900"
      style={{ minHeight: "var(--tg-vh, 100dvh)", height: "var(--tg-vh, 100dvh)" }}
    >
      <header
        className="sticky top-0 z-30 border-b border-line/70 bg-bg-900/95 backdrop-blur-md"
        style={{ paddingTop: "var(--tg-safe-top)" }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <BrandMark size={40} />
          <BrandWord />
          <div className="ml-auto flex items-center gap-2">
            <span className="chip">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-good" />
              {updatedAt ? "online" : "…"}
            </span>
          </div>
        </div>
        {user?.first_name && (
          <div className="px-4 pb-2 text-[12px] text-ink-300">
            С возвращением, <span className="text-ink-100">{user.first_name}</span>
          </div>
        )}
      </header>

      <PullToRefresh onRefresh={onRefresh}>
        <main
          className="px-4 pt-4"
          style={{ paddingBottom: "calc(58px + var(--tg-safe-bottom) + 28px)" }}
        >
          {tab === "markets" && (
            <MarketsScreen
              coins={coins}
              loading={loading}
              error={error}
              onRetry={refresh}
              onOpenCoin={setDetail}
            />
          )}
          {tab === "signals" && <SignalsScreen coins={coins} loading={loading} />}
          {tab === "ai" && <AIScreen coins={coins} />}
          {tab === "portfolio" && (
            <PortfolioScreen
              coins={coins}
              loading={loading}
              holdings={holdings}
              onSetUnits={setUnits}
              onReset={reset}
            />
          )}
          {tab === "settings" && <SettingsScreen />}
        </main>
      </PullToRefresh>

      <BottomNav active={tab} onChange={setTab} />

      <CoinDetail coin={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
