"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { THEME_KEY, applyTheme, readThemePref, type ThemePref } from "@/lib/theme";

export function ThemeMenu() {
  const menuRef = useRef<HTMLDivElement>(null);
  const prefRef = useRef<ThemePref>("system");
  const openRef = useRef(false);
  const shownRef = useRef(false);
  const expandedRef = useRef(false);

  const sync = () => {
    const menu = menuRef.current;
    if (!menu) {
      return;
    }
    applyTheme(prefRef.current);
    const pop = menu.querySelector<HTMLDivElement>("#themePop");
    const btn = menu.querySelector<HTMLButtonElement>("#themeBtn");
    if (!pop || !btn) {
      return;
    }
    pop.hidden = !openRef.current;
    pop.classList.toggle("show", shownRef.current);
    btn.setAttribute("aria-expanded", String(expandedRef.current));
    pop.querySelectorAll<HTMLButtonElement>("[data-pref]").forEach((opt) => {
      opt.setAttribute("aria-checked", String(opt.dataset.pref === prefRef.current));
    });
  };

  useLayoutEffect(() => {
    prefRef.current = readThemePref();
  }, []);

  useLayoutEffect(() => {
    sync();
  });

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) {
      return;
    }
    const btn = menu.querySelector<HTMLButtonElement>("#themeBtn");
    const pop = menu.querySelector<HTMLDivElement>("#themePop");
    if (!btn || !pop) {
      return;
    }
    const opts = [...pop.querySelectorAll<HTMLButtonElement>("[data-pref]")];
    let hideTimer = 0;

    const paint = () => {
      applyTheme(prefRef.current);
      sync();
    };
    const setPref = (next: ThemePref) => {
      prefRef.current = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* private mode */
      }
      paint();
    };
    const openPop = () => {
      window.clearTimeout(hideTimer);
      openRef.current = true;
      shownRef.current = false;
      expandedRef.current = true;
      sync();
      requestAnimationFrame(() => {
        shownRef.current = true;
        sync();
        const current = opts.find((opt) => opt.dataset.pref === prefRef.current) ?? opts[0];
        current?.focus();
      });
    };
    const closePop = (focusBtn: boolean) => {
      shownRef.current = false;
      expandedRef.current = false;
      sync();
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        if (!shownRef.current) {
          openRef.current = false;
          sync();
        }
      }, 220);
      if (focusBtn) {
        btn.focus();
      }
    };

    const onBtn = (event: Event) => {
      event.stopPropagation();
      if (!openRef.current) {
        openPop();
      } else {
        closePop(false);
      }
    };
    const onDocClick = (event: MouseEvent) => {
      const target = event.target;
      if (openRef.current && target instanceof Node && !menu.contains(target)) {
        closePop(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && openRef.current) {
        closePop(true);
      }
    };
    const onOptClick = (event: Event) => {
      const target = event.currentTarget;
      if (!(target instanceof HTMLButtonElement)) {
        return;
      }
      const next = target.dataset.pref;
      if (next === "light" || next === "dark" || next === "system") {
        setPref(next);
        closePop(true);
      }
    };
    const onOptKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        return;
      }
      event.preventDefault();
      const index = opts.indexOf(event.currentTarget as HTMLButtonElement);
      if (index < 0) {
        return;
      }
      const next = (index + (event.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
      opts[next]?.focus();
    };

    btn.addEventListener("click", onBtn);
    opts.forEach((opt) => {
      opt.addEventListener("click", onOptClick);
      opt.addEventListener("keydown", onOptKey);
    });
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      if (prefRef.current === "system") {
        paint();
      }
    };
    mq.addEventListener("change", onScheme);
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_KEY) {
        prefRef.current = readThemePref();
        paint();
      }
    };
    window.addEventListener("storage", onStorage);
    paint();

    return () => {
      window.clearTimeout(hideTimer);
      btn.removeEventListener("click", onBtn);
      opts.forEach((opt) => {
        opt.removeEventListener("click", onOptClick);
        opt.removeEventListener("keydown", onOptKey);
      });
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onScheme);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return (
    <div className="theme" id="themeMenu" ref={menuRef}>
      <button
        className="theme-btn"
        id="themeBtn"
        type="button"
        aria-haspopup="true"
        aria-expanded="false"
        aria-label="Thème d'affichage"
      >
        <svg className="ic ic-sun" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </svg>
        <svg className="ic ic-moon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
        </svg>
        <svg className="ic ic-auto" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="12.5" rx="1.5" />
          <path d="M8.5 20.5h7M12 17v3.5" />
        </svg>
      </button>
      <div className="theme-pop" id="themePop" role="radiogroup" aria-label="Thème" hidden>
        <button type="button" role="radio" data-pref="light" aria-checked="false">
          <span>Clair</span>
          <i aria-hidden="true" />
        </button>
        <button type="button" role="radio" data-pref="dark" aria-checked="false">
          <span>Sombre</span>
          <i aria-hidden="true" />
        </button>
        <button type="button" role="radio" data-pref="system" aria-checked="false">
          <span>Système</span>
          <i aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
