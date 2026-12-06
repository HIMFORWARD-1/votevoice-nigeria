import { useEffect } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LANGS } from "@/content/lang";
import { t } from "@/content/ui";
import { useA11y, hydratePrefs } from "@/lib/prefs";
import { canSpeak, speak, useOnline } from "@/components/blocks";

const TABS = [
  { to: "/", key: "navHome" },
  { to: "/register", key: "navBefore" },
  { to: "/election-day", key: "navDay" },
  { to: "/inclusion", key: "navSupport" },
  { to: "/more", key: "navMore" },
] as const;

function tabOn(to: string, pathname: string) {
  if (to === "/") return pathname === "/";
  if (to === "/register") return pathname.startsWith("/register");
  if (to === "/election-day") {
    return pathname.startsWith("/election-day") || pathname.startsWith("/practice") || pathname.startsWith("/story") || pathname.startsWith("/units") || pathname.startsWith("/result-check") || pathname.startsWith("/how-winner") || pathname.startsWith("/results-guide");
  }
  if (to === "/inclusion") return pathname.startsWith("/inclusion");
  return !(
    pathname === "/" ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/election-day") ||
    pathname.startsWith("/practice") ||
    pathname.startsWith("/story") ||
    pathname.startsWith("/units") ||
    pathname.startsWith("/result-check") ||
    pathname.startsWith("/how-winner") ||
    pathname.startsWith("/results-guide") ||
    pathname.startsWith("/inclusion")
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [prefs, update] = useA11y();
  const online = useOnline();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const lang = prefs.lang;

  useEffect(() => {
    hydratePrefs();
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then((reg) => reg.update()).catch(() => undefined);
  }, []);

  useEffect(() => {
    const code = lang === "ig" ? "ig-NG" : lang === "ha" ? "ha-NG" : lang === "yo" ? "yo-NG" : "en-NG";
    document.documentElement.lang = code;
  }, [lang]);

  useEffect(() => {
    if (!prefs.autoRead || !canSpeak(lang)) return;
    const heading = document.querySelector("h1")?.textContent ?? "";
    const body = document.querySelector("[data-read]")?.textContent ?? "";
    if (heading) speak(`${heading}. ${body}`, lang);
  }, [pathname, lang, prefs.autoRead]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-green focus:px-3 focus:py-2 focus:text-on-green">
        {t(lang, "skip")}
      </a>
      <div className="sticky top-0 z-30 bg-paper">
        <header className="border-b border-line">
          <div className="mx-auto flex max-w-[1100px] items-center gap-3 px-4 py-3">
            <img src="/brand/himforward.png" alt="" width={72} height={72} className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-full object-cover" />
            <div>
              <p className="font-serif text-3xl font-black leading-none text-green">{t(lang, "appName")}</p>
              <p className="mt-1 text-sm font-semibold leading-tight text-ink">{t(lang, "powered")}</p>
            </div>
          </div>
        </header>
        {!online ? (
          <p className="bg-amber-bg px-4 py-2 text-center text-sm font-semibold text-amber" role="status">
            {t(lang, "offline")}
          </p>
        ) : null}
        <div className="border-b border-line">
          <div className="mx-auto flex max-w-[1100px] flex-col gap-3 px-4 py-3">
            <div role="group" aria-label={t(lang, "languages")} className="grid grid-cols-5 gap-1">
              {LANGS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={lang === item.id}
                  className="lang-key min-h-11 rounded-full px-1 text-sm"
                  onClick={() => update({ lang: item.id })}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <details className="rounded-card border border-line bg-card px-3 py-1">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold">{t(lang, "a11y")}</summary>
              <div role="group" aria-label={t(lang, "a11y")} className="flex flex-wrap gap-2 pb-3">
                <Toggle label={t(lang, "large")} on={prefs.large} onClick={() => update({ large: !prefs.large })} />
                <Toggle label={t(lang, "contrast")} on={prefs.contrast} onClick={() => update({ contrast: !prefs.contrast })} />
                <Toggle label={t(lang, "simple")} on={prefs.simple} onClick={() => update({ simple: !prefs.simple })} />
                <Toggle label={t(lang, "autoRead")} on={prefs.autoRead} onClick={() => update({ autoRead: !prefs.autoRead })} />
                <Toggle label={t(lang, "lowData")} on={prefs.lowData} onClick={() => update({ lowData: !prefs.lowData })} />
              </div>
            </details>
          </div>
        </div>
      </div>
      <main id="content" className="mx-auto max-w-[1100px] px-4 pb-24">
        {children}
      </main>
      <footer className="mx-auto max-w-[1100px] space-y-2 px-4 pb-28 text-sm leading-relaxed text-muted">
        <p>
          {t(lang, "footer")} <Link className="font-semibold text-green" to="/judges">{t(lang, "forJudges")}</Link>
        </p>
        <p>{t(lang, "independent")}</p>
        <p className="font-semibold text-ink">© 2026 HIMForward · Created by Ugwu Tochi Peace. All rights reserved.</p>
      </footer>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card" aria-label="Primary">
        <ul className="mx-auto flex max-w-[1100px]">
          {TABS.map((tab) => {
            const active = tabOn(tab.to, pathname);
            return (
              <li key={tab.to} className="min-w-0 flex-1">
                <Link
                  to={tab.to}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center justify-center px-1 text-center text-sm font-bold ${active ? "text-green" : "text-ink"}`}
                >
                  {t(lang, tab.key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${on ? "border-green bg-green text-on-green" : "border-line bg-card text-ink"}`}
    >
      {label}
    </button>
  );
}
