import { NextResponse } from "next/server";
import { normalizeEmail } from "@/lib/email";
import { sendConfirmEmail } from "@/lib/send-confirm";
import { beginSignup } from "@/lib/waitlist";

export const runtime = "nodejs";

type NotifyBody = {
  email?: unknown;
  majors?: unknown;
  variants?: unknown;
};

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export async function POST(request: Request) {
  let body: NotifyBody;
  try {
    body = (await request.json()) as NotifyBody;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  if (typeof body.email !== "string") {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  if (!email) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const majors = flag(body.majors, true);
  const variants = flag(body.variants, false);
  if (!majors && !variants) {
    return NextResponse.json({ ok: false, error: "empty" }, { status: 400 });
  }

  try {
    const result = await beginSignup(email, majors, variants);
    if (result.status === "pending") {
      const sent = await sendConfirmEmail(
        email,
        result.confirmToken,
        result.unsubToken,
        majors,
        variants,
      );
      if (!sent) {
        return NextResponse.json({ ok: false, error: "email" }, { status: 502 });
      }
    }
    return NextResponse.json({ ok: true, status: result.status });
  } catch (error) {
    console.error("Waitlist save failed", error);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
