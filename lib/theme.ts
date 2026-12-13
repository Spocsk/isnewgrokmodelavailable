export const THEME_KEY = "grok-tracker-theme";

export type ThemePref = "light" | "dark" | "system";

export const THEME_BOOT = `(function(){var k=${JSON.stringify(THEME_KEY)};var p="system";try{p=localStorage.getItem(k)||"system";}catch(e){}if(p!=="light"&&p!=="dark"&&p!=="system")p="system";var d=p==="dark"||(p==="system"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);var h=document.documentElement;h.dataset.theme=d?"dark":"light";h.dataset.themePref=p;h.style.colorScheme=d?"dark":"light";var m=document.getElementById("themeColor");if(m)m.setAttribute("content",d?"#0f0e0c":"#f3f1ec");})();`;

export function readThemePref(): ThemePref {
  let pref = "system";
  try {
    pref = localStorage.getItem(THEME_KEY) || "system";
  } catch {
    pref = "system";
  }
  return pref === "light" || pref === "dark" || pref === "system" ? pref : "system";
}

export function applyTheme(pref: ThemePref): void {
  const dark =
    pref === "dark" ||
    (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const html = document.documentElement;
  html.dataset.theme = dark ? "dark" : "light";
  html.dataset.themePref = pref;
  html.style.colorScheme = dark ? "dark" : "light";
  document
    .getElementById("themeColor")
    ?.setAttribute("content", dark ? "#0f0e0c" : "#f3f1ec");
}
