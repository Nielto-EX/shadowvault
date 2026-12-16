import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * Lightweight Keep-Alive endpoint triggered every 3 days by Vercel Cron (vercel.json)
 * Prevents Supabase Free Tier from pausing due to 7-day inactivity.
 */
export async function GET() {
  const timestamp = new Date().toISOString();

  if (!supabase) {
    return NextResponse.json({
      ok: true,
      mode: "static-fallback",
      message: "Supabase env vars not set yet; keepalive endpoint is ready.",
      timestamp
    });
  }

  try {
    const { error } = await supabase.from("builds").select("id").limit(1);
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message, timestamp },
        { status: 500 }
      );
    }
    return NextResponse.json({
      ok: true,
      mode: "supabase-active",
      message: "Supabase Free Tier pinged successfully (anti-pause).",
      timestamp
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message, timestamp }, { status: 500 });
  }
}
