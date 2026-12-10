"use client";

import type { Coin, Holding } from "@/lib/types";
import { CoinIcon } from "../CoinIcon";
import { fmtPrice, fmtPct } from "@/lib/format";
import { useTelegram } from "../TelegramProvider";

export function PortfolioScreen({
  coins,
  loading,
  holdings,
  onSetUnits,
  onReset,
}: {
  coins: Coin[];
  loading: boolean;
  holdings: Holding[];
  onSetUnits: (coinId: string, units: number) => void;
  onReset: () => void;
}) {
  const { haptic } = useTelegram();

  const rows = holdings
    .map((h) => {
      const coin = coins.find((c) => c.id === h.coinId);
      if (!coin) return null;
      const value = h.units * coin.price;
      return { coin, units: h.units, value };
    })
    .filter(Boolean) as { coin: Coin; units: number; value: number }[];

  const total = rows.reduce((a, r) => a + r.value, 0);
  const weightedChange =
    total > 0
      ? rows.reduce((a, r) => a + (r.coin.change24h ?? 0) * (r.value / total), 0)
      : 0;
  const up = weightedChange >= 0;

  return (
    <div className="fade-in space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-bold text-ink-100">Портфель</h2>
        <button
          type="button"
          onClick={() => {
            haptic("medium");
            onReset();
          }}
          className="chip"
        >
          Сброс
        </button>
      </div>

      <div className="card relative overflow-hidden p-5">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand/10 blur-2xl" />
        <div className="text-[12px] text-ink-300">Общая стоимость</div>
        {loading && !rows.length ? (
          <div className="skeleton mt-2 h-8 w-40 rounded" />
        ) : (
          <div className="stat-num mt-1 text-3xl font-extrabold text-ink-100">
            {fmtPrice(total)}
          </div>
        )}
        <div className={`stat-num mt-1 text-sm font-semibold ${up ? "text-good" : "text-bad"}`}>
          {fmtPct(weightedChange)} · 24ч
        </div>
        <div className="mt-1 text-[11px] text-ink-400">Сохраняется на устройстве</div>
      </div>

      <div className="card divide-y divide-line/70 overflow-hidden">
        {loading && !rows.length
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <div className="skeleton h-[34px] w-[34px] rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-3 w-20 rounded" />
                  <div className="skeleton h-2.5 w-14 rounded" />
                </div>
                <div className="skeleton h-3 w-16 rounded" />
              </div>
            ))
          : rows.length === 0
            ? (
              <div className="p-4 text-center text-sm text-ink-300">
                Портфель пуст. Добавьте позиции ниже или нажмите «Сброс».
              </div>
            )
            : rows.map((r) => {
                const cUp = (r.coin.change24h ?? 0) >= 0;
                return (
                  <div key={r.coin.id} className="flex items-center gap-3 px-4 py-3">
                    <CoinIcon src={r.coin.image} symbol={r.coin.symbol} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-ink-100">{r.coin.symbol}</div>
                      <div className="stat-num text-[11px] text-ink-300">
                        {r.units} {r.coin.symbol}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="stat-num text-sm font-semibold text-ink-100">
                        {fmtPrice(r.value)}
                      </div>
                      <div className={`stat-num text-[12px] ${cUp ? "text-good" : "text-bad"}`}>
                        {fmtPct(r.coin.change24h)}
                      </div>
                    </div>
                  </div>
                );
              })}
      </div>

      {coins.length > 0 && (
        <div className="space-y-2">
          <div className="px-1 text-[12px] font-medium text-ink-300">Быстрое изменение</div>
          <div className="card space-y-2 p-3">
            {coins.slice(0, 5).map((c) => {
              const h = holdings.find((x) => x.coinId === c.id);
              const units = h?.units ?? 0;
              return (
                <div key={c.id} className="flex items-center gap-2">
                  <CoinIcon src={c.image} symbol={c.symbol} size={28} />
                  <span className="w-12 text-xs font-semibold text-ink-100">{c.symbol}</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={units || ""}
                    placeholder="0"
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      onSetUnits(c.id, Number.isFinite(v) && v > 0 ? v : 0);
                    }}
                    className="stat-num flex-1 rounded-lg border border-line bg-bg-800 px-2.5 py-1.5 text-sm text-ink-100"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
