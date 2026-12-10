"use client";

import { useState } from "react";
import { useTelegram } from "../TelegramProvider";
import { useNotifications, type NotifySettings } from "@/lib/useNotifications";
import { sendTelegramPush } from "@/lib/notifyClient";

function Toggle({
  on,
  onChange,
  disabled,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        on ? "bg-brand" : "bg-bg-700 border border-line"
      } ${disabled ? "opacity-40" : ""}`}
      aria-pressed={on}
    >
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
          on ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export function SettingsScreen() {
  const { user, haptic, platform } = useTelegram();
  const { settings, update } = useNotifications();
  const [testStatus, setTestStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [testError, setTestError] = useState("");

  const set = (patch: Partial<NotifySettings>) => {
    haptic("light");
    update(patch);
  };

  const sendTest = async () => {
    if (!user?.id) {
      setTestStatus("err");
      setTestError("Откройте приложение внутри Telegram");
      return;
    }
    setTestStatus("sending");
    setTestError("");
    haptic("medium");
    const res = await sendTelegramPush(
      user.id,
      "🔔 <b>QUANTSIGNAL</b>\nТестовое уведомление. Всё работает!",
    );
    if (res.ok) {
      setTestStatus("ok");
    } else {
      setTestStatus("err");
      setTestError(res.error || "Ошибка отправки");
    }
  };

  return (
    <div className="fade-in space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-bold text-ink-100">Уведомления</h2>
        <span className="chip">{platform}</span>
      </div>

      {!user?.id && (
        <div className="card border-bad/30 p-4 text-sm text-ink-200">
          Чтобы получать push, откройте мини-приложение <b>внутри Telegram</b> через бота.
        </div>
      )}

      <div className="card divide-y divide-line/70 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div>
            <div className="text-sm font-semibold text-ink-100">Push-уведомления</div>
            <div className="text-[11px] text-ink-300">Сообщения от бота в Telegram</div>
          </div>
          <Toggle
            on={settings.enabled}
            onChange={(v) => set({ enabled: v })}
            disabled={!user?.id}
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div>
            <div className="text-sm font-semibold text-ink-100">Сильные сигналы</div>
            <div className="text-[11px] text-ink-300">Уверенность ≥ 80%</div>
          </div>
          <Toggle
            on={settings.highConfidence}
            onChange={(v) => set({ highConfidence: v })}
            disabled={!settings.enabled || !user?.id}
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div>
            <div className="text-sm font-semibold text-ink-100">Портфель</div>
            <div className="text-[11px] text-ink-300">Крупные движения (±5%)</div>
          </div>
          <Toggle
            on={settings.portfolioAlerts}
            onChange={(v) => set({ portfolioAlerts: v })}
            disabled={!settings.enabled || !user?.id}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={sendTest}
        disabled={!user?.id || testStatus === "sending"}
        className="btn-primary w-full disabled:opacity-50"
      >
        {testStatus === "sending" ? "Отправка…" : "Отправить тест"}
      </button>

      {testStatus === "ok" && (
        <p className="text-center text-sm text-good">✓ Уведомление отправлено</p>
      )}
      {testStatus === "err" && (
        <p className="text-center text-sm text-bad">{testError}</p>
      )}

      <div className="card space-y-2 p-4 text-[12px] leading-relaxed text-ink-300">
        <p className="font-semibold text-ink-200">Как это работает</p>
        <p>1. Создайте бота в @BotFather и получите токен.</p>
        <p>
          2. Добавьте в окружение сервера:{" "}
          <code className="text-brand">TELEGRAM_BOT_TOKEN=…</code>
        </p>
        <p>3. Пользователь должен хотя бы раз написать боту «/start».</p>
        <p>4. Включите уведомления здесь — бот будет присылать сигналы.</p>
      </div>
    </div>
  );
}
