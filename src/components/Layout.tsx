import type { ReactNode } from "react";
import { CalendarDays, History, Instagram, MapPin } from "lucide-react";
import type { PublicConfig } from "../../shared/types";
import { formatDateRange } from "../lib/format";
import { href } from "../lib/router";
import { cx } from "./ui";

const NAV = [
  { path: "", label: "Home", kn: "ಮುಖಪುಟ" },
  { path: "matches", label: "Matches", kn: "ಪಂದ್ಯಗಳು" },
  { path: "teams", label: "Teams", kn: "ತಂಡಗಳು" },
  { path: "players", label: "Players", kn: "ಆಟಗಾರರು" },
  { path: "owners", label: "Owners", kn: "ಮಾಲೀಕರು" },
];

function Crest({ src, size = 64 }: { src?: string; size?: number }) {
  if (src) {
    return <img src={src} alt="Bandhavya Trophy logo" width={size} height={size} className="shrink-0 rounded-full border-2 border-gold-500 bg-navy-950 object-cover" />;
  }
  return <img src="/favicon.svg" alt="" width={size} height={size} className="shrink-0 rounded-2xl" />;
}

export function Layout({ config, active, viewingSeason, children }: { config: PublicConfig | null; active: string; viewingSeason?: number; children: ReactNode }) {
  const s = config?.settings;
  const year = config?.season;
  const isPast = Boolean(config && config.season !== config.currentSeason);
  const regOpen = config?.payment.mode && config.payment.mode !== "closed";
  const keep = viewingSeason; // keep the selected season while navigating

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <a href={href("", keep)} className="flex items-center gap-4">
            <Crest src={s?.logo_url} />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">{s?.organiser_en || "MCC Juniors"} presents</p>
              <p className="text-xl font-bold leading-tight sm:text-2xl">
                {s?.name_en || "Bandhavya Trophy"} {year}
              </p>
              <p className="font-kn text-sm text-gold-100/90">{s?.name_kn ? `${s.name_kn} ${year}` : ""}</p>
            </div>
          </a>
          {s && (
            <div className="flex flex-col gap-1 text-sm text-navy-100 sm:items-end">
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4 text-gold-400" aria-hidden />{formatDateRange(s)}</span>
              {s.venue && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-gold-400" aria-hidden />{s.venue}</span>}
            </div>
          )}
        </div>
        <div className="h-0.5 bg-gradient-to-r from-gold-500 via-gold-400 to-transparent" aria-hidden />
        <nav aria-label="Main" className="mx-auto max-w-6xl px-2 sm:px-4">
          <ul className="no-scrollbar flex gap-1 overflow-x-auto py-1.5">
            {NAV.map((item) => (
              <li key={item.path}>
                <a
                  href={href(item.path, keep)}
                  aria-current={active === item.path ? "page" : undefined}
                  className={cx(
                    "block whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active === item.path ? "bg-white/10 text-white" : "text-navy-100 hover:bg-white/5 hover:text-white",
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="ml-auto">
              <a
                href={href("register")}
                aria-current={active === "register" ? "page" : undefined}
                className={cx(
                  "block whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition-colors",
                  regOpen ? "bg-gold-500 text-navy-950 hover:bg-gold-400" : "text-navy-100 hover:bg-white/5 hover:text-white",
                )}
              >
                {regOpen ? "Register now" : "Registration"}
              </a>
            </li>
          </ul>
        </nav>
      </header>

      {isPast && config && (
        <div className="border-b border-gold-500/30 bg-gold-50">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm sm:px-6">
            <span className="inline-flex items-center gap-2 text-gold-700">
              <History className="size-4" aria-hidden /> You are viewing the {config.season} season archive.
            </span>
            <a href={href(active)} className="font-semibold text-navy-800 underline underline-offset-2">
              Go to {config.currentSeason} season
            </a>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-semibold text-ink">{s?.name_en || "Bandhavya Trophy"} · {s?.organiser_en || "MCC Juniors"}</p>
            {s?.tagline_kn && <p className="font-kn text-xs text-subtle">{s.tagline_kn}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {config && config.seasons.length > 1 && (
              <span className="flex items-center gap-2">
                <span className="text-subtle">Seasons:</span>
                {config.seasons.map((x) => (
                  <a key={x.year} href={href(active, x.is_current ? undefined : x.year)} className={cx("font-medium hover:text-navy-900", x.year === config.season && "text-navy-900 underline underline-offset-2")}>
                    {x.year}
                  </a>
                ))}
              </span>
            )}
            {s?.instagram_url && (
              <a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-navy-900">
                <Instagram className="size-4" aria-hidden /> {s.instagram_handle || "Instagram"}
              </a>
            )}
            <a href={href("status")} className="hover:text-navy-900">Check registration</a>
            <a href={href("admin")} className="hover:text-navy-900">Organiser login</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
