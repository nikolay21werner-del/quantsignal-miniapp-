"use client";

import type { Coin } from "@/lib/types";
import { CoinIcon } from "./CoinIcon";
import { Sparkline } from "./Sparkline";
import { fmtPrice, fmtPct, fmtCompact } from "@/lib/format";
import { useTelegram } from "./TelegramProvider";

type Props = {
  coin: Coin | null;
  onClose: () => void;
};

export function CoinDetail({ coin, onClose }: Props) {
  const { haptic } = useTelegram();
  if (!coin) return null;
  const up = (coin.change24h ?? 0) >= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center modal-backdrop"
      onClick={() => {
        haptic("light");
        onClose();
      }}
    >
      <div
        className="animate-slide-up w-full max-w-md rounded-t-3xl border border-line/80 bg-bg-900 px-4 pb-8 pt-3"
        style={{ paddingBottom: "calc(var(--tg-safe-bottom) + 24px)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />

        <div className="flex items-center gap-3">
          <CoinIcon src={coin.image} symbol={coin.symbol} size={48} />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-bold text-ink-100">{coin.symbol}</div>
            <div className="text-sm text-ink-300">{coin.name}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              haptic("light");
              onClose();
            }}
            className="grid h-9 w-9 place-items-center rounded-full bg-bg-800 text-ink-300"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 flex items-end justify-between">
          <div>
            <div className="stat-num text-3xl font-extrabold text-ink-100">
              {fmtPrice(coin.price)}
            </div>
            <div className={`stat-num mt-1 text-sm font-semibold ${up ? "text-good" : "text-bad"}`}>
              {fmtPct(coin.change24h)} · 24ч
            </div>
          </div>
          <Sparkline data={coin.sparkline} positive={up} width={120} height={40} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="card p-3">
            <div className="text-[11px] text-ink-300">Капитализация</div>
            <div className="stat-num mt-1 text-sm font-semibold text-ink-100">
              {fmtCompact(coin.marketCap)}
            </div>
          </div>
          <div className="card p-3">
            <div className="text-[11px] text-ink-300">Объём 24ч</div>
            <div className="stat-num mt-1 text-sm font-semibold text-ink-100">
              {fmtCompact(coin.volume)}
            </div>
          </div>
        </div>

        <p className="mt-4 text-[12px] leading-relaxed text-ink-300">
          Данные обновляются в реальном времени с CoinGecko. Используйте сигналы AI как
          ориентир, а не как финансовую рекомендацию.
        </p>
      </div>
    </div>
  );
}
