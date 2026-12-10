export async function sendTelegramPush(
  chatId: number | string,
  text: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId, text, parseMode: "HTML" }),
    });
    const json = await res.json();
    return json;
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

export function formatSignalPush(params: {
  symbol: string;
  side: "LONG" | "SHORT";
  confidence: number;
  entry: number;
  target: number;
  stop: number;
}): string {
  const emoji = params.side === "LONG" ? "🟢" : "🔴";
  return (
    `${emoji} <b>QUANTSIGNAL</b>\n` +
    `<b>${params.symbol}</b> ${params.side} · ${params.confidence}%\n` +
    `Вход: <code>${params.entry}</code>\n` +
    `Цель: <code>${params.target}</code>\n` +
    `Стоп: <code>${params.stop}</code>`
  );
}
