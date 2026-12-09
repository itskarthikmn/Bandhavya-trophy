import type { ReactNode } from "react";
import { BarChart3, CalendarDays, History, Instagram, MapPin, ShieldCheck, Trophy } from "lucide-react";
import type { PublicConfig } from "../../shared/types";
import { formatDateRange } from "../lib/format";
import { href } from "../lib/router";
import { cx } from "./ui";

const NAV = [
  { path: "", label: "Home", kn: "ಮುಖಪುಟ" },
  { path: "matches", label: "Fixtures & Results", kn: "ಪಂದ್ಯಗಳು" },
  { path: "teams", label: "Teams", kn: "ತಂಡಗಳು" },
  { path: "players", label: "Players", kn: "ಆಟಗಾರರು" },
  { path: "owners", label: "Owners", kn: "ಮಾಲೀಕರು" },
];

export function Crest({ src, size = 64, className }: { src?: string; size?: number; className?: string }) {
  if (src) {
    return <img src={src} alt="Bandhavya Trophy logo" width={size} height={size} style={{ width: size, height: size }} className={cx("crest-glow shrink-0 rounded-full bg-white object-cover", className)} />;
  }
  return (
    <span style={{ width: size, height: size }} className={cx("crest-glow inline-flex shrink-0 items-center justify-center rounded-full bg-brand-600 text-white", className)}>
      <Trophy style={{ width: size * 0.5, height: size * 0.5 }} aria-hidden />
    </span>
  );
}

export function Layout({ config, active, viewingSeason, children }: { config: PublicConfig | null; active: string; viewingSeason?: number; children: ReactNode }) {
  const s = config?.settings;
  const year = config?.season;
  const isPast = Boolean(config && config.season !== config.currentSeason);
  const regOpen = config?.payment.mode && config.payment.mode !== "closed";
  const keep = viewingSeason; // keep the selected season while navigating

  return (
    <div className="flex min-h-screen flex-col">
      {/* Official strip */}
      <div className="bg-brand-600 text-[11px] text-white sm:text-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
          <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider">
            <ShieldCheck className="size-3.5" aria-hidden /> Official website
            <span className="hidden font-normal normal-case tracking-normal text-white/80 sm:inline">· {s?.organiser_en || "MCC Juniors"}</span>
          </span>
          <span className="flex items-center gap-4">
            {s?.instagram_url && (
              <a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <Instagram className="size-3.5" aria-hidden /> <span className="hidden sm:inline">{s.instagram_handle || "Instagram"}</span>
              </a>
            )}
            <a href={href("status")} className="hover:underline">Check registration</a>
          </span>
        </div>
      </div>

      {/* Main header */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 text-ink shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2.5 sm:px-6">
          <a href={href("", keep)} className="flex min-w-0 items-center gap-3">
            <Crest src={s?.logo_url} size={44} />
            <span className="min-w-0 leading-tight">
              <span className="font-display block truncate text-base font-extrabold uppercase tracking-wide text-ink sm:text-lg">
                {s?.name_en || "Bandhavya Trophy"} <span className="text-brand-600">{year}</span>
              </span>
              <span className="font-kn block truncate text-xs text-subtle">{s?.name_kn || "ಬಾಂಧವ್ಯ ಟ್ರೋಫಿ"}</span>
            </span>
          </a>
          <nav aria-label="Main" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.path}>
                  <a
                    href={href(item.path, keep)}
                    aria-current={active === item.path ? "page" : undefined}
                    className={cx(
                      "relative block px-3 py-2 text-sm font-semibold transition-colors",
                      active === item.path ? "text-brand-600 after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[3px] after:rounded-full after:bg-brand-600" : "text-ink/80 hover:text-brand-600",
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a
            href={href("register")}
            aria-current={active === "register" ? "page" : undefined}
            className={cx(
              "ml-auto shrink-0 rounded-lg px-4 py-2 text-sm font-bold uppercase tracking-wide transition-colors lg:ml-2",
              regOpen ? "bg-brand-600 text-white shadow-sm hover:bg-brand-700" : "border border-line text-ink hover:border-brand-600 hover:text-brand-600",
            )}
          >
            {regOpen ? "Register now" : "Registration"}
          </a>
        </div>
        {/* Mobile / tablet nav */}
        <nav aria-label="Main" className="border-t border-line lg:hidden">
          <ul className="no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 sm:px-4">
            {NAV.map((item) => (
              <li key={item.path}>
                <a
                  href={href(item.path, keep)}
                  aria-current={active === item.path ? "page" : undefined}
                  className={cx(
                    "block whitespace-nowrap border-b-[3px] px-3 py-2.5 text-sm font-semibold",
                    active === item.path ? "border-brand-600 text-brand-600" : "border-transparent text-ink/70",
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {isPast && config && (
        <div className="relative z-10 border-b border-sun-400/60 bg-sun-100">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm sm:px-6">
            <span className="inline-flex items-center gap-2 font-medium text-ink">
              <History className="size-4" aria-hidden /> You are viewing the {config.season} season archive.
            </span>
            <a href={href(active)} className="font-semibold text-brand-700 underline underline-offset-2">
              Go to {config.currentSeason} season
            </a>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>

      <footer className="mt-16 border-t border-line bg-soft text-muted">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Crest src={s?.logo_url} size={56} />
              <div>
                <p className="font-display text-lg font-extrabold uppercase text-ink">{s?.name_en || "Bandhavya Trophy"}</p>
                <p className="font-kn text-sm text-brand-600">{s?.name_kn}</p>
              </div>
            </div>
            {s?.tagline_kn && <p className="font-kn mt-4 text-sm text-ink">{s.tagline_kn}</p>}
            <p className="mt-2 text-sm">Organised by {s?.organiser_en || "MCC Juniors"}</p>
          </div>
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-ink">Tournament</p>
            <ul className="space-y-2 text-sm">
              {NAV.map((item) => <li key={item.path}><a href={href(item.path, keep)} className="hover:text-brand-600">{item.label}</a></li>)}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-ink">Players</p>
            <ul className="space-y-2 text-sm">
              <li><a href={href("register")} className="hover:text-brand-600">Player registration</a></li>
              <li><a href={href("status")} className="hover:text-brand-600">Check registration status</a></li>
              {s?.scoring_url && <li><a href={s.scoring_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-brand-600"><BarChart3 className="size-3.5" aria-hidden />Live scores</a></li>}
              {s?.instagram_url && <li><a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-brand-600"><Instagram className="size-3.5" aria-hidden />{s.instagram_handle || "Instagram"}</a></li>}
            </ul>
          </div>
          {s && (
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-ink">Venue & dates</p>
              <ul className="space-y-2 text-sm">
                <li className="flex gap-2"><CalendarDays className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />{formatDateRange(s)}</li>
                {s.venue && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />{s.venue}</li>}
                {s.format && <li className="flex gap-2"><Trophy className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />{s.format}</li>}
              </ul>
            </div>
          )}
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© {config?.currentSeason || new Date().getFullYear()} {s?.organiser_en || "MCC Juniors"}. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {config && config.seasons.length > 1 && (
                <span className="flex items-center gap-2">
                  <span className="text-subtle">Seasons</span>
                  {config.seasons.map((x) => (
                    <a key={x.year} href={href(active, x.is_current ? undefined : x.year)} className={cx("rounded px-1.5 py-0.5 font-semibold hover:text-brand-600", x.year === config.season && "bg-brand-600 text-white hover:text-brand-600")}>
                      {x.year}
                    </a>
                  ))}
                </span>
              )}
              <a href={href("admin")} className="hover:text-brand-600">Organiser login</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
