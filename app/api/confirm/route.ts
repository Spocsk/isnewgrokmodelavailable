import { NextResponse } from "next/server";
import { sendAvailableIfNeeded } from "@/lib/dispatch";
import { SITE_URL } from "@/lib/site";
import { confirmByToken } from "@/lib/waitlist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function redirect(kind: "confirme" | "invalide") {
  return NextResponse.redirect(`${SITE_URL}/?alerte=${kind}`);
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";

  try {
    const row = await confirmByToken(token);
    if (!row) {
      return redirect("invalide");
    }

    await sendAvailableIfNeeded(row.email, row.unsubToken, row.notifiedModel);

    return redirect("confirme");
  } catch (error) {
    console.error("Confirm failed", error);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
