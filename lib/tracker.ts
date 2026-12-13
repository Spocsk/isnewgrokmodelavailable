import {
  RELEASES,
  type Release,
  type ReleaseType,
} from "./releases";

export const TYPE_LABEL: Record<ReleaseType, string> = {
  majeure: "Majeure",
  mineure: "Mineure",
  variante: "Variante",
};

const MOIS_L = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

export type Filter = "all" | ReleaseType;

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  if (
    year === undefined ||
    month === undefined ||
    day === undefined ||
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day)
  ) {
    throw new Error(`Bad date: ${iso}`);
  }
  return new Date(year, month - 1, day);
}

/** Calendar day in Paris, so the server render and the browser agree. */
export function calendarToday(now = new Date(), timeZone = "Europe/Paris"): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  return new Date(year, month - 1, day);
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function fmtShort(iso: string): string {
  const date = parseISODate(iso);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${date.getFullYear()}`;
}

export function fmtLong(iso: string): string {
  const date = parseISODate(iso);
  const month = MOIS_L[date.getMonth()];
  if (!month) {
    throw new Error(`Bad month in ${iso}`);
  }
  return `${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function fmtToday(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${date.getFullYear()}`;
}

export function heroVersion(name: string): string {
  return name.replace(/^Grok\s*/, "");
}

export function latestFlagship(list: readonly Release[] = RELEASES): Release {
  const last = [...list].reverse().find((release) => release.type !== "variante");
  if (!last) {
    throw new Error("No flagship release");
  }
  return last;
}

export function countType(type: ReleaseType, list: readonly Release[] = RELEASES): number {
  return list.filter((release) => release.type === type).length;
}

export function chronoIndex(release: Release, list: readonly Release[] = RELEASES): number {
  return list.findIndex((item) => item.id === release.id);
}

export function gapAfterPrevious(release: Release, list: readonly Release[] = RELEASES): string {
  const index = chronoIndex(release, list);
  if (index <= 0) {
    return "Première version";
  }
  const previous = list[index - 1];
  if (!previous) {
    return "Première version";
  }
  const days = daysBetween(parseISODate(previous.date), parseISODate(release.date));
  return `${days} jours après ${previous.name}`;
}

export type TrackerStats = {
  count: number;
  avgGap: number;
  recentGap: number;
  months: number;
};

export function trackerStats(today: Date, list: readonly Release[] = RELEASES): TrackerStats {
  const flagship = list.filter((release) => release.type !== "variante");
  const gaps: number[] = [];
  for (let i = 1; i < flagship.length; i += 1) {
    const previous = flagship[i - 1];
    const current = flagship[i];
    if (!previous || !current) {
      continue;
    }
    gaps.push(daysBetween(parseISODate(previous.date), parseISODate(current.date)));
  }
  const first = list[0];
  if (!first || gaps.length === 0) {
    throw new Error("Not enough releases to compute stats");
  }
  const avg = (values: number[]) =>
    Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  return {
    count: list.length,
    avgGap: avg(gaps),
    recentGap: avg(gaps.slice(-4)),
    months: Math.round(daysBetween(parseISODate(first.date), today) / 30.44),
  };
}
