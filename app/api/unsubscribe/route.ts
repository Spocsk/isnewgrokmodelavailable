import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";
import { deleteByUnsubToken } from "@/lib/waitlist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";

  try {
    const removed = await deleteByUnsubToken(token);
    const kind = removed ? "desinscrit" : "invalide";
    return NextResponse.redirect(`${SITE_URL}/?alerte=${kind}`);
  } catch (error) {
    console.error("Unsubscribe failed", error);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
