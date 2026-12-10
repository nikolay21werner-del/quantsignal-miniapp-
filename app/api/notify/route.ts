import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return NextResponse.json(
      { ok: false, error: "TELEGRAM_BOT_TOKEN not configured" },
      { status: 500 },
    );
  }

  let body: { chatId?: number | string; text?: string; parseMode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const chatId = body.chatId;
  const text = (body.text || "").trim();
  if (!chatId || !text) {
    return NextResponse.json(
      { ok: false, error: "chatId and text are required" },
      { status: 400 },
    );
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: body.parseMode || "HTML",
        disable_web_page_preview: true,
      }),
    });

    const data = await res.json();
    if (!data.ok) {
      return NextResponse.json(
        { ok: false, error: data.description || "Telegram API error" },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, messageId: data.result?.message_id });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
