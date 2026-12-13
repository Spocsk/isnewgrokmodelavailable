import { ensureWaitlistTable } from "./db";
import { newToken } from "./token";

type EmailRow = {
  email: string;
};

type ConfirmedRow = {
  confirmed_at: string | null;
};

type TokenRow = {
  unsub_token: string | null;
};

export type SignupResult =
  | { status: "exists" }
  | { status: "pending"; confirmToken: string; unsubToken: string };

export async function beginSignup(
  email: string,
  majors: boolean,
  variants: boolean,
): Promise<SignupResult> {
  const sql = await ensureWaitlistTable();
  const found = (await sql`
    SELECT confirmed_at
    FROM waitlist
    WHERE email = ${email}
  `) as ConfirmedRow[];

  const confirmToken = newToken();
  const unsubToken = newToken();
  const existing = found[0];

  if (existing?.confirmed_at) {
    await sql`
      UPDATE waitlist
      SET majors = ${majors}, variants = ${variants}
      WHERE email = ${email}
    `;
    return { status: "exists" };
  }

  if (existing) {
    const rows = (await sql`
      UPDATE waitlist
      SET confirm_token = ${confirmToken},
          unsub_token = COALESCE(unsub_token, ${unsubToken}),
          majors = ${majors},
          variants = ${variants}
      WHERE email = ${email}
      RETURNING unsub_token
    `) as TokenRow[];
    return {
      status: "pending",
      confirmToken,
      unsubToken: rows[0]?.unsub_token ?? unsubToken,
    };
  }

  await sql`
    INSERT INTO waitlist (email, confirm_token, unsub_token, majors, variants)
    VALUES (${email}, ${confirmToken}, ${unsubToken}, ${majors}, ${variants})
  `;
  return { status: "pending", confirmToken, unsubToken };
}

export async function confirmByToken(
  token: string,
): Promise<{ email: string; unsubToken: string; notifiedModel: string | null } | null> {
  if (!token) {
    return null;
  }
  const sql = await ensureWaitlistTable();
  const rows = (await sql`
    UPDATE waitlist
    SET confirmed_at = COALESCE(confirmed_at, now())
    WHERE confirm_token = ${token}
    RETURNING email, unsub_token, notified_model
  `) as { email: string; unsub_token: string | null; notified_model: string | null }[];
  const row = rows[0];
  if (!row?.unsub_token) {
    return null;
  }
  return { email: row.email, unsubToken: row.unsub_token, notifiedModel: row.notified_model };
}

export async function deleteByUnsubToken(token: string): Promise<boolean> {
  if (!token) {
    return false;
  }
  const sql = await ensureWaitlistTable();
  const rows = (await sql`
    DELETE FROM waitlist
    WHERE unsub_token = ${token}
    RETURNING email
  `) as EmailRow[];
  return rows.length > 0;
}

export async function listUnnotified(
  model: string,
): Promise<{ email: string; unsubToken: string }[]> {
  const sql = await ensureWaitlistTable();
  const rows = (model === "grok-4.7"
    ? await sql`
        SELECT email, unsub_token
        FROM waitlist
        WHERE confirmed_at IS NOT NULL
          AND majors = true
          AND unsub_token IS NOT NULL
          AND notified_model IS NULL
      `
    : await sql`
        SELECT email, unsub_token
        FROM waitlist
        WHERE confirmed_at IS NOT NULL
          AND majors = true
          AND unsub_token IS NOT NULL
          AND (notified_model IS DISTINCT FROM ${model})
      `) as { email: string; unsub_token: string }[];
  return rows.map((row) => ({ email: row.email, unsubToken: row.unsub_token }));
}

export async function markNotified(email: string, model = "grok-4.8"): Promise<void> {
  const sql = await ensureWaitlistTable();
  await sql`
    UPDATE waitlist
    SET notified_at = now(),
        notified_model = ${model}
    WHERE email = ${email}
  `;
}
