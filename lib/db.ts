import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

type Sql = NeonQueryFunction<false, false>;

let sql: Sql | null = null;
let tableReady = false;

export function getSql(): Sql {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!sql) {
    sql = neon(url);
  }
  return sql;
}

export async function ensureWaitlistTable(): Promise<Sql> {
  const client = getSql();
  if (!tableReady) {
    await client`
      CREATE TABLE IF NOT EXISTS waitlist (
        email text PRIMARY KEY,
        created_at timestamptz NOT NULL DEFAULT now(),
        notified_at timestamptz
      )
    `;
    await client`ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS confirmed_at timestamptz`;
    await client`ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS confirm_token text`;
    await client`ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS unsub_token text`;
    await client`ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS majors boolean NOT NULL DEFAULT true`;
    await client`ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS variants boolean NOT NULL DEFAULT false`;
    await client`ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS notified_model text`;
    await client`
      UPDATE waitlist
      SET notified_model = 'grok-4.7'
      WHERE notified_at IS NOT NULL AND notified_model IS NULL
    `;
    // Rows from before double opt-in were already subscribed.
    await client`
      UPDATE waitlist
      SET confirmed_at = created_at
      WHERE confirmed_at IS NULL AND confirm_token IS NULL
    `;
    await client`
      UPDATE waitlist
      SET unsub_token = gen_random_uuid()::text
      WHERE unsub_token IS NULL
    `;
    await client`
      CREATE UNIQUE INDEX IF NOT EXISTS waitlist_confirm_token_idx
      ON waitlist (confirm_token) WHERE confirm_token IS NOT NULL
    `;
    await client`
      CREATE UNIQUE INDEX IF NOT EXISTS waitlist_unsub_token_idx
      ON waitlist (unsub_token) WHERE unsub_token IS NOT NULL
    `;
    tableReady = true;
  }
  return client;
}
