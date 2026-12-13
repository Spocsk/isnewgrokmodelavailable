"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { NEXT_RELEASES, RELEASES, type Release, type ReleaseType } from "@/lib/releases";
import {
  TYPE_LABEL,
  calendarToday,
  chronoIndex,
  countType,
  daysBetween,
  fmtLong,
  fmtShort,
  fmtToday,
  gapAfterPrevious,
  heroVersion,
  latestFlagship,
  parseISODate,
  trackerStats,
  type Filter,
} from "@/lib/tracker";
import { ThemeMenu } from "./theme-menu";

const ALERT_HINT =
  "Un e-mail de confirmation te sera envoyé. L'alerte part quand Grok 4.8 est sur le catalogue. L'inscription compte après le clic sur le lien.";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "majeure", label: "Majeures" },
  { id: "mineure", label: "Mineures" },
  { id: "variante", label: "Variantes" },
];

function CountUp({ value, duration = 1400 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 0 : duration;
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const progress = dur === 0 ? 1 : Math.min(1, (now - started) / dur);
      setShown(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  return <>{shown}</>;
}

function useReveal() {
  const seen = useRef<WeakSet<Element>>(new WeakSet());
  useLayoutEffect(() => {
    document.querySelectorAll(".reveal").forEach((el) => {
      if (seen.current.has(el)) {
        el.classList.add("in");
      }
    });
  });
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          seen.current.add(entry.target);
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      },
      { threshold: 0.15 },
    );
    document.querySelectorAll(".reveal").forEach((el) => {
      if (!seen.current.has(el)) {
        obs.observe(el);
      }
    });
    return () => obs.disconnect();
  });
}

function Stat({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          return;
        }
        setOn(true);
        obs.disconnect();
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div className="stat reveal" ref={ref}>
      <span className="stat-n">{on ? <CountUp value={value} /> : 0}</span>
      <span className="stat-l mono">{label}</span>
    </div>
  );
}

function TypeMark({ type }: { type: ReleaseType }) {
  return (
    <span className={`tl-type ${type}`}>
      <i aria-hidden="true" />
      {TYPE_LABEL[type]}
    </span>
  );
}

function Prov({ label }: { label?: string }) {
  return <span className="tl-prov">{label || "provisoire"}</span>;
}

function releaseMarks(release: Release, latestId: string) {
  return (
    <>
      {release.provisoire ? <Prov label={release.provisoireLabel} /> : null}
      {release.tag ? <span className="tl-prov">{release.tag}</span> : null}
      {release.id === latestId ? <span className="latest">Actuelle</span> : null}
    </>
  );
}

export function Tracker() {
  const today = calendarToday();
  const latest = latestFlagship();
  const stats = trackerStats(today);
  const options = [...RELEASES].reverse();
  const [filter, setFilter] = useState<Filter>("all");
  const [pulse, setPulse] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [aId, setAId] = useState("grok-4");
  const [bId, setBId] = useState(latest.id);
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [drawerOn, setDrawerOn] = useState(false);
  const [email, setEmail] = useState("");
  const [majors, setMajors] = useState(true);
  const [variants, setVariants] = useState(false);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState(ALERT_HINT);
  const [ok, setOk] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);
  const hideTimer = useRef(0);
  const openFrame = useRef(0);
  const drawerGen = useRef(0);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useReveal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const kind = new URLSearchParams(window.location.search).get("alerte");
    const next =
      kind === "confirme"
        ? { ok: true, text: "Inscription confirmée." }
        : kind === "desinscrit"
          ? { ok: true, text: "Tu es désinscrit." }
          : kind === "invalide"
            ? { ok: false, text: "Ce lien n'est plus valable." }
            : null;
    if (!next) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      setOk(next.ok);
      setMsg(next.text);
      document.getElementById("alerte")?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  const closeDrawer = useCallback(() => {
    const gen = ++drawerGen.current;
    window.cancelAnimationFrame(openFrame.current);
    setDrawerOn(false);
    const back = lastFocus.current;
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (drawerGen.current === gen) {
        setDrawerId(null);
      }
    }, 500);
    back?.focus();
  }, []);

  useEffect(() => {
    if (!drawerOn) {
      return;
    }
    closeBtn.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDrawer();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOn, closeDrawer]);

  function openDrawer(id: string) {
    drawerGen.current += 1;
    lastFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setDrawerId(id);
    window.cancelAnimationFrame(openFrame.current);
    openFrame.current = window.requestAnimationFrame(() => setDrawerOn(true));
  }

  function scrollToAlert() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("alerte")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    window.setTimeout(() => document.getElementById("alertEmail")?.focus({ preventScroll: true }), reduce ? 0 : 700);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setOk(false);
      setMsg("Entre une adresse e-mail valide.");
      return;
    }
    if (!majors && !variants) {
      setOk(false);
      setMsg("Choisis au moins une catégorie.");
      return;
    }
    setSending(true);
    setOk(false);
    setMsg("Envoi…");
    try {
      const response = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, majors, variants }),
      });
      const data = (await response.json()) as { ok?: boolean; status?: string; error?: string };
      if (!response.ok || !data.ok) {
        setMsg(
          data.error === "email"
            ? "L'e-mail n'a pas pu partir. Réessaie."
            : "Une erreur est survenue. Réessaie.",
        );
        return;
      }
      setOk(true);
      setMsg(
        data.status === "exists"
          ? "Cette adresse est déjà inscrite."
          : "Un e-mail de confirmation t'a été envoyé. L'inscription compte après le clic sur le lien.",
      );
    } catch {
      setMsg("Une erreur est survenue. Réessaie.");
    } finally {
      setSending(false);
    }
  }

  const selected = RELEASES.find((release) => release.id === drawerId) ?? null;
  const compareA = RELEASES.find((release) => release.id === aId) ?? latest;
  const compareB = RELEASES.find((release) => release.id === bId) ?? latest;
  const gap = Math.abs(daysBetween(parseISODate(compareA.date), parseISODate(compareB.date)));
  const counts: Record<Filter, number> = {
    all: RELEASES.length,
    majeure: countType("majeure"),
    mineure: countType("mineure"),
    variante: countType("variante"),
  };

  let year: string | null = null;
  let delay = 0;
  const yearCount = new Map<string, number>();
  for (const release of RELEASES) {
    if (filter !== "all" && release.type !== filter) {
      continue;
    }
    const key = release.date.slice(0, 4);
    yearCount.set(key, (yearCount.get(key) ?? 0) + 1);
  }
  const rows: ReactNode[] = [];
  for (const release of [...RELEASES].reverse()) {
    const itemYear = release.date.slice(0, 4);
    if (itemYear !== year) {
      year = itemYear;
      const count = yearCount.get(itemYear) ?? 0;
      rows.push(
        <li key={itemYear} className={`tl-year${count === 0 ? " is-hidden" : ""}`} data-year={itemYear}>
          <span>{itemYear}</span>
          <span>
            {count} {count > 1 ? "sorties" : "sortie"}
          </span>
        </li>,
      );
    }
    const shown = filter === "all" || release.type === filter;
    const itemDelay = shown ? delay : 0;
    if (shown) {
      delay += 1;
    }
    rows.push(
      <li
        key={`${release.id}-${pulse}`}
        className={`tl-item${shown ? "" : " is-hidden"}${pulse > 0 && shown ? " enter" : ""}`}
        data-type={release.type}
        data-year={itemYear}
        style={pulse > 0 && shown ? { animationDelay: `${itemDelay * 35}ms` } : undefined}
      >
        <button className="tl-row" type="button" data-id={release.id} onClick={() => openDrawer(release.id)}>
          <span className="tl-date">{fmtShort(release.date)}</span>
          <span className="tl-name">
            {release.name}
            {release.id === latest.id ? <span className="latest">Actuelle</span> : null}
          </span>
          <TypeMark type={release.type} />
          <span className="tl-sum">
            {release.summary}
            {release.provisoire ? <Prov label={release.provisoireLabel} /> : null}
            {release.tag ? <span className="tl-prov">{release.tag}</span> : null}
          </span>
          <span className="tl-go" aria-hidden="true">
            ↗
          </span>
        </button>
      </li>,
    );
  }

  const selectedIndex = selected ? chronoIndex(selected) : -1;

  return (
    <>
      <header className={`nav${scrolled ? " is-scrolled" : ""}`} id="nav">
        <a className="brand" href="#top">
          <span className="brand-mark" />
          Grok<span className="dim">/</span>Tracker
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#historique">Historique</a>
          <a href="#comparer">Comparer</a>
          <a href="#suite">La suite</a>
        </nav>
        <div className="nav-right">
          <ThemeMenu />
          <button className="btn-alert" id="navAlert" type="button" onClick={scrollToAlert}>
            M&apos;alerter <span className="arrow">↗</span>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="heroTitle">
          <div className="hero-top mono">
            <span>Dernière version sortie</span>
            <span className="hero-status">
              <i aria-hidden="true" />
              à jour au <span id="todayLabel">{fmtToday(today)}</span>
            </span>
          </div>
          <h1 className="hero-title" id="heroTitle">
            <span className="hero-grok">Grok</span>
            <span className="hero-ver" id="heroVer">
              {heroVersion(latest.name)}
            </span>
          </h1>
          <div className="hero-bottom">
            <dl className="hero-meta">
              <div>
                <dt className="mono">Sortie le</dt>
                <dd id="heroDate">
                  {fmtLong(latest.date)}
                  {latest.provisoire ? <Prov label={latest.provisoireLabel} /> : null}
                </dd>
              </div>
              <div>
                <dt className="mono">Depuis</dt>
                <dd>
                  <span id="heroAgo" className="accent">
                    <CountUp value={daysBetween(parseISODate(latest.date), today)} duration={1600} />
                  </span>{" "}
                  jours
                </dd>
              </div>
              <div>
                <dt className="mono">Type</dt>
                <dd id="heroType">{TYPE_LABEL[latest.type]}</dd>
              </div>
            </dl>
            <p className="hero-sum" id="heroSum">
              {latest.summary}
            </p>
            <a className="link-src mono" id="heroSrc" href={latest.source} target="_blank" rel="noopener noreferrer">
              Source ↗
            </a>
          </div>
          <div className="hero-scroll mono" aria-hidden="true">
            <span>Défiler</span>
            <i />
          </div>
        </section>

        <section className="stats" aria-label="Chiffres clés">
          <Stat value={stats.count} label="versions suivies" />
          <Stat value={stats.avgGap} label="jours en moyenne entre deux versions phares" />
          <Stat value={stats.recentGap} label="jours en moyenne sur les 4 derniers écarts" />
          <Stat value={stats.months} label="mois depuis Grok-1" />
        </section>

        <section className="section" id="historique">
          <div className="section-head reveal">
            <span className="eyebrow mono">01 — Historique</span>
            <h2>
              Toutes les
              <br />
              versions
            </h2>
            <div className="filters" role="tablist" aria-label="Filtrer par type">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  className={`chip${filter === item.id ? " is-on" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={filter === item.id}
                  onClick={() => {
                    setFilter(item.id);
                    setPulse((n) => n + 1);
                  }}
                >
                  {item.label} <span className="mono">{counts[item.id]}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="tl-head mono" aria-hidden="true">
            <span>Date</span>
            <span>Version</span>
            <span>Type</span>
            <span>Résumé</span>
            <span />
          </div>
          <ol className="timeline" id="timeline">
            {rows}
          </ol>
        </section>

        <section className="section compare" id="comparer">
          <div className="section-head reveal">
            <span className="eyebrow mono">02 — Comparer</span>
            <h2>
              Deux versions,
              <br />
              côte à côte
            </h2>
          </div>
          <div className="cmp reveal">
            <CompareCol
              label="Version A"
              selectId="cmpA"
              value={compareA.id}
              onChange={setAId}
              release={compareA}
              today={today}
              options={options}
            />
            <div className="cmp-mid">
              <span className="mono">Écart</span>
              <strong id="cmpGap">
                <CountUp value={gap} duration={700} />
              </strong>
              <span className="mono">jours</span>
            </div>
            <CompareCol
              label="Version B"
              selectId="cmpB"
              value={compareB.id}
              onChange={setBId}
              release={compareB}
              today={today}
              options={options}
            />
          </div>
        </section>

        <section className="section next" id="suite">
          <div className="section-head reveal">
            <span className="eyebrow mono">03 — La suite</span>
            <h2>
              Prochaines
              <br />
              sorties
            </h2>
            <p className="section-lead">
              Rien de confirmé par une annonce officielle. Tout ce bloc est <em>non confirmé</em>.
            </p>
          </div>
          <div className="next-grid" id="nextGrid">
            {NEXT_RELEASES.map((item, index) => (
              <article className="next-card reveal" key={item.name}>
                <div className="next-top">
                  <span className="mono next-idx">{String(index + 1).padStart(2, "0")}</span>
                  <span className="badge">{item.label}</span>
                </div>
                <h3 className="next-name">{item.name}</h3>
                <p className="next-text">{item.text}</p>
                <a className="link-src mono" href={item.source} target="_blank" rel="noopener noreferrer">
                  {item.sourceLabel} ↗
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="alert" id="alerte">
          <div className="alert-inner reveal">
            <span className="eyebrow mono">04 — Alertes</span>
            <h2 className="alert-title">
              Préviens-moi
              <br />
              pour Grok 4.8
              <span className="accent">.</span>
            </h2>
            <form className="alert-form" id="alertForm" noValidate onSubmit={onSubmit}>
              <div className="alert-row">
                <input
                  type="email"
                  id="alertEmail"
                  placeholder="ton@email"
                  aria-label="Adresse e-mail"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <button type="submit" className="btn-solid" disabled={sending}>
                  M&apos;alerter <span className="arrow">→</span>
                </button>
              </div>
              <div className="alert-opts">
                <label className="toggle">
                  <input
                    type="checkbox"
                    id="optMajor"
                    checked={majors}
                    onChange={(event) => setMajors(event.target.checked)}
                  />
                  <span />
                  Versions majeures et mineures
                </label>
                <label className="toggle">
                  <input
                    type="checkbox"
                    id="optVar"
                    checked={variants}
                    onChange={(event) => setVariants(event.target.checked)}
                  />
                  <span />
                  Variantes aussi
                </label>
              </div>
              <p className={`alert-msg mono${ok ? " ok" : ""}`} id="alertMsg">
                {msg}
              </p>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer mono">
        <span>Sources liées sur chaque ligne</span>
        <span>Données vérifiées le 13.12.2026</span>
        <a href="#top">Haut ↑</a>
      </footer>

      <div
        className={`drawer-bg${drawerOn ? " show" : ""}`}
        id="drawerBg"
        hidden={drawerId === null}
        onClick={closeDrawer}
      />
      <aside
        className={`drawer${drawerOn ? " open" : ""}`}
        id="drawer"
        aria-hidden={!drawerOn}
        aria-labelledby="dName"
      >
        <button className="drawer-close mono" id="drawerClose" type="button" aria-label="Fermer" ref={closeBtn} onClick={closeDrawer}>
          Fermer ✕
        </button>
        <span className="mono drawer-idx" id="dIdx">
          {selected ? `N° ${String(selectedIndex + 1).padStart(2, "0")} / ${String(RELEASES.length).padStart(2, "0")}` : ""}
        </span>
        <h3 className="drawer-name" id="dName">
          {selected?.name}
        </h3>
        <div className="drawer-tags" id="dTags">
          {selected ? <TypeMark type={selected.type} /> : null}
          {selected ? releaseMarks(selected, latest.id) : null}
        </div>
        <dl className="drawer-list">
          <div>
            <dt className="mono">Date</dt>
            <dd id="dDate">{selected ? fmtLong(selected.date) : ""}</dd>
          </div>
          <div>
            <dt className="mono">Écart avec la précédente</dt>
            <dd id="dGap">{selected ? gapAfterPrevious(selected) : ""}</dd>
          </div>
          <div>
            <dt className="mono">Résumé</dt>
            <dd id="dSum">{selected?.summary}</dd>
          </div>
          <div id="dNoteRow" hidden={!selected?.note}>
            <dt className="mono">Note</dt>
            <dd id="dNote">{selected?.note}</dd>
          </div>
        </dl>
        {selected ? (
          <a className="link-src mono" id="dSrc" href={selected.source} target="_blank" rel="noopener noreferrer">
            {selected.sourceLabel} ↗
          </a>
        ) : (
          <a className="link-src mono" id="dSrc" href="#top">
            Source ↗
          </a>
        )}
      </aside>
    </>
  );
}

function CompareCol({
  label,
  selectId,
  value,
  onChange,
  release,
  today,
  options,
}: {
  label: string;
  selectId: string;
  value: string;
  onChange: (id: string) => void;
  release: Release;
  today: Date;
  options: readonly Release[];
}) {
  const index = chronoIndex(release);
  return (
    <div className="cmp-col">
      <label className="mono" htmlFor={selectId}>
        {label}
      </label>
      <div className="select-wrap">
        <select id={selectId} value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} — {fmtShort(item.date)}
            </option>
          ))}
        </select>
      </div>
      <div className="cmp-name">{release.name}</div>
      <dl className="cmp-list">
        <div>
          <dt className="mono">Date</dt>
          <dd>
            {fmtLong(release.date)}
            {release.provisoire ? <Prov label={release.provisoireLabel} /> : null}
          </dd>
        </div>
        <div>
          <dt className="mono">Type</dt>
          <dd>
            {TYPE_LABEL[release.type]}
            {release.tag ? ` · ${release.tag}` : ""}
          </dd>
        </div>
        <div>
          <dt className="mono">Résumé</dt>
          <dd>{release.summary}</dd>
        </div>
        <div>
          <dt className="mono">Depuis la sortie</dt>
          <dd>{daysBetween(parseISODate(release.date), today)} jours</dd>
        </div>
        <div>
          <dt className="mono">Position</dt>
          <dd>
            {index + 1}
            <sup>e</sup> sortie sur {RELEASES.length}
          </dd>
        </div>
        <div>
          <dt className="mono">Source</dt>
          <dd>
            <a className="link-src mono" href={release.source} target="_blank" rel="noopener noreferrer">
              {release.sourceLabel} ↗
            </a>
          </dd>
        </div>
      </dl>
    </div>
  );
}
