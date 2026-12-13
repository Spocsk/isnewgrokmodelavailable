import { NextResponse } from "next/server";
import { detectGrok48 } from "@/lib/detect-grok-47";
import { sendAvailableEmail } from "@/lib/send-available";
import { SITE_URL } from "@/lib/site";
import { confirmByToken, markNotified } from "@/lib/waitlist";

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

    const catalogue = await detectGrok48();
    if (catalogue.available === true) {
      const sent = await sendAvailableEmail(row.email, row.unsubToken);
      if (sent) {
        await markNotified(row.email);
      }
    }

    return redirect("confirme");
  } catch (error) {
    console.error("Confirm failed", error);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
