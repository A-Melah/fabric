// app/api/wishes/route.js
import { NextResponse } from "next/server";

const SCRIPT_URL = process.env.WISHES_SCRIPT_URL;

export async function GET() {
  if (!SCRIPT_URL) return NextResponse.json({ wishes: [] });
  try {
    const res = await fetch(SCRIPT_URL, { cache: "no-store" });
    const data = await res.json();
    return NextResponse.json({ wishes: data.wishes || [] });
  } catch {
    return NextResponse.json({ wishes: [] }, { status: 502 });
  }
}

export async function POST(req) {
  try {
    const { name, message, website } = await req.json();
    if (website) return NextResponse.json({ success: true }); // honeypot: bot
    const n = String(name || "")
      .trim()
      .slice(0, 60);
    const m = String(message || "")
      .trim()
      .slice(0, 500);
    if (!n || !m)
      return NextResponse.json(
        { success: false, message: "Name and message are required." },
        { status: 400 },
      );
    if (!SCRIPT_URL)
      return NextResponse.json(
        { success: false, message: "Wishes are not set up yet." },
        { status: 500 },
      );
    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ name: n, message: m }),
    });
    const data = await res.json();
    return NextResponse.json({ success: !!data.success });
  } catch {
    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}
