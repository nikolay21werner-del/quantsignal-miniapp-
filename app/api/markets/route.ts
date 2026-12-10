import { NextResponse } from "next/server";

export const revalidate = 30;
export const dynamic = "force-dynamic";

const COINS = [
  "bitcoin",
  "ethereum",
  "solana",
  "binancecoin",
  "ripple",
  "cardano",
  "dogecoin",
  "avalanche-2",
  "chainlink",
  "polkadot",
];

export async function GET() {
  const url =
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd" +
    `&ids=${COINS.join(",")}` +
    "&order=market_cap_desc&per_page=10&page=1&sparkline=true&price_change_percentage=24h";

  try {
    const res = await fetch(url, {
      headers: {
        accept: "application/json",
        "user-agent": "QUANTSIGNAL-MiniApp/0.3",
      },
      next: { revalidate: 30 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `CoinGecko ${res.status}`, coins: [], ts: Date.now() },
        { status: 200 },
      );
    }

    const data = await res.json();
    const coins = (Array.isArray(data) ? data : []).map((c: any) => ({
      id: c.id,
      symbol: String(c.symbol || "").toUpperCase(),
      name: c.name,
      image: c.image,
      price: Number(c.current_price) || 0,
      change24h: Number(c.price_change_percentage_24h) || 0,
      marketCap: Number(c.market_cap) || 0,
      volume: Number(c.total_volume) || 0,
      sparkline: Array.isArray(c.sparkline_in_7d?.price)
        ? c.sparkline_in_7d.price.slice(-24)
        : [],
    }));

    return NextResponse.json({ ok: true, coins, ts: Date.now() });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: String(e), coins: [], ts: Date.now() },
      { status: 200 },
    );
  }
}
