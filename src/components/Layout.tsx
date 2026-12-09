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
    return <img src={src} alt="Bandhavya Trophy logo" width={size} height={size} style={{ width: size, height: size }} className={cx("crest-glow shrink-0 rounded-full bg-navy-950 object-cover", className)} />;
  }
  return (
    <span style={{ width: size, height: size }} className={cx("crest-glow inline-flex shrink-0 items-center justify-center rounded-full bg-navy-900 text-gold-400", className)}>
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
      <div className="bg-navy-950 text-[11px] text-navy-100 sm:text-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
          <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider">
            <ShieldCheck className="size-3.5 text-gold-400" aria-hidden /> Official website
            <span className="hidden font-normal normal-case tracking-normal text-navy-100/70 sm:inline">· {s?.organiser_en || "MCC Juniors"}</span>
          </span>
          <span className="flex items-center gap-4">
            {s?.instagram_url && (
              <a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-gold-400">
                <Instagram className="size-3.5" aria-hidden /> <span className="hidden sm:inline">{s.instagram_handle || "Instagram"}</span>
              </a>
            )}
            <a href={href("status")} className="hover:text-gold-400">Check registration</a>
          </span>
        </div>
      </div>

      {/* Main header */}
      <header className="sticky top-0 z-40 border-b-[3px] border-gold-500 bg-navy-900/95 text-white shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2.5 sm:px-6">
          <a href={href("", keep)} className="flex min-w-0 items-center gap-3">
            <Crest src={s?.logo_url} size={46} />
            <span className="min-w-0 leading-tight">
              <span className="font-display block truncate text-base font-extrabold uppercase tracking-wide sm:text-lg">
                {s?.name_en || "Bandhavya Trophy"} <span className="text-gold-400">{year}</span>
              </span>
              <span className="font-kn block truncate text-xs text-gold-100/80">{s?.name_kn || "ಬಾಂಧವ್ಯ ಟ್ರೋಫಿ"}</span>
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
                      active === item.path ? "text-gold-400 after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[3px] after:bg-white" : "text-navy-100 hover:text-white",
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
              regOpen ? "bg-gold-gradient text-navy-950 shadow-md hover:brightness-105" : "border border-white/25 text-navy-100 hover:bg-white/10",
            )}
          >
            {regOpen ? "Register now" : "Registration"}
          </a>
        </div>
        {/* Mobile / tablet nav */}
        <nav aria-label="Main" className="border-t border-white/10 lg:hidden">
          <ul className="no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 sm:px-4">
            {NAV.map((item) => (
              <li key={item.path}>
                <a
                  href={href(item.path, keep)}
                  aria-current={active === item.path ? "page" : undefined}
                  className={cx(
                    "block whitespace-nowrap border-b-[3px] px-3 py-2.5 text-sm font-semibold",
                    active === item.path ? "border-gold-400 text-gold-400" : "border-transparent text-navy-100",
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
        <div className="relative z-10 border-b border-gold-500/40 bg-gold-100">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm sm:px-6">
            <span className="inline-flex items-center gap-2 font-medium text-gold-700">
              <History className="size-4" aria-hidden /> You are viewing the {config.season} season archive.
            </span>
            <a href={href(active)} className="font-semibold text-navy-800 underline underline-offset-2">
              Go to {config.currentSeason} season
            </a>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>

      <footer className="bg-stadium mt-10 border-t-4 border-gold-500 text-navy-100">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Crest src={s?.logo_url} size={56} />
              <div>
                <p className="font-display text-lg font-extrabold uppercase text-white">{s?.name_en || "Bandhavya Trophy"}</p>
                <p className="font-kn text-sm text-gold-400">{s?.name_kn}</p>
              </div>
            </div>
            {s?.tagline_kn && <p className="font-kn mt-4 text-sm text-gold-100/80">{s.tagline_kn}</p>}
            <p className="mt-2 text-sm">Organised by {s?.organiser_en || "MCC Juniors"}</p>
          </div>
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-gold-400">Tournament</p>
            <ul className="space-y-2 text-sm">
              {NAV.map((item) => <li key={item.path}><a href={href(item.path, keep)} className="hover:text-white">{item.label}</a></li>)}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-gold-400">Players</p>
            <ul className="space-y-2 text-sm">
              <li><a href={href("register")} className="hover:text-white">Player registration</a></li>
              <li><a href={href("status")} className="hover:text-white">Check registration status</a></li>
              {s?.scoring_url && <li><a href={s.scoring_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-white"><BarChart3 className="size-3.5" aria-hidden />Live scores</a></li>}
              {s?.instagram_url && <li><a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-white"><Instagram className="size-3.5" aria-hidden />{s.instagram_handle || "Instagram"}</a></li>}
            </ul>
          </div>
          {s && (
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-gold-400">Venue & dates</p>
              <ul className="space-y-2 text-sm">
                <li className="flex gap-2"><CalendarDays className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />{formatDateRange(s)}</li>
                {s.venue && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />{s.venue}</li>}
                {s.format && <li className="flex gap-2"><Trophy className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />{s.format}</li>}
              </ul>
            </div>
          )}
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© {config?.currentSeason || new Date().getFullYear()} {s?.organiser_en || "MCC Juniors"}. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {config && config.seasons.length > 1 && (
                <span className="flex items-center gap-2">
                  <span className="text-navy-100/60">Seasons</span>
                  {config.seasons.map((x) => (
                    <a key={x.year} href={href(active, x.is_current ? undefined : x.year)} className={cx("rounded px-1.5 py-0.5 font-semibold hover:text-white", x.year === config.season && "bg-gold-500 text-navy-950 hover:text-navy-950")}>
                      {x.year}
                    </a>
                  ))}
                </span>
              )}
              <a href={href("admin")} className="hover:text-white">Organiser login</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
