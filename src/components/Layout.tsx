import type { ReactNode } from "react";
import { BarChart3, CalendarDays, Handshake, History, House, Instagram, MapPin, Shield, Trophy, Users } from "lucide-react";
import type { PublicConfig } from "../../shared/types";
import { formatDateRange } from "../lib/format";
import { href } from "../lib/router";
import { cx } from "./ui";

const NAV = [
  { path: "", label: "Home", short: "Home", kn: "ಮುಖಪುಟ", Icon: House },
  { path: "matches", label: "Fixtures & Results", short: "Matches", kn: "ಪಂದ್ಯಗಳು", Icon: CalendarDays },
  { path: "teams", label: "Teams", short: "Teams", kn: "ತಂಡಗಳು", Icon: Shield },
  { path: "players", label: "Players", short: "Players", kn: "ಆಟಗಾರರು", Icon: Users },
  { path: "owners", label: "Owners", short: "Owners", kn: "ಮಾಲೀಕರು", Icon: Handshake },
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
      {/* Karnataka flag stripe */}
      <div className="flex h-1.5" aria-hidden><span className="flex-1 bg-sun-400" /><span className="flex-1 bg-brand-600" /></div>

      <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:gap-4 sm:px-6 sm:py-2.5">
          <a href={href("", keep)} className="flex min-w-0 items-center gap-2.5">
            <Crest src={s?.logo_url} size={40} />
            <span className="min-w-0 leading-none">
              <span className="font-poster block truncate text-lg uppercase text-ink sm:text-2xl">
                <span className="sm:hidden">{(s?.name_en || "Bandhavya Trophy").split(" ")[0]}</span><span className="hidden sm:inline">{s?.name_en || "Bandhavya Trophy"}</span> <span className="text-brand-600">{year}</span>
              </span>
              <span className="font-kn mt-0.5 block truncate text-[11px] font-semibold text-muted">{s?.name_kn || "ಬಾಂಧವ್ಯ ಟ್ರೋಫಿ"}</span>
            </span>
          </a>
          <nav aria-label="Main" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {NAV.map((item) => (
                <li key={item.path}>
                  <a
                    href={href(item.path, keep)}
                    aria-current={active === item.path ? "page" : undefined}
                    className={cx(
                      "block rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors",
                      active === item.path ? "bg-ink text-sun-400" : "text-ink hover:bg-sun-200",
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
              "shadow-print-sm ml-auto shrink-0 rounded-lg border-2 border-ink px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide transition-transform hover:-translate-y-0.5 sm:px-4 sm:text-sm lg:ml-3",
              regOpen ? "bg-brand-600 text-white" : "bg-sun-400 text-ink",
            )}
          >
            <span className="sm:hidden">Register</span><span className="hidden sm:inline">{regOpen ? "Register now" : "Registration"}</span>
          </a>
        </div>
      </header>

      {isPast && config && (
        <div className="relative z-10 border-b-2 border-ink bg-ink text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm sm:px-6">
            <span className="inline-flex items-center gap-2 font-medium">
              <History className="size-4 text-sun-400" aria-hidden /> Viewing the {config.season} archive
            </span>
            <a href={href(active)} className="font-bold text-sun-400 underline underline-offset-2">
              Back to {config.currentSeason}
            </a>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>

      {/* Phone / tablet tab bar */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {NAV.map(({ path, short, Icon }) => {
            const on = active === path;
            return (
              <li key={path}>
                <a href={href(path, keep)} aria-current={on ? "page" : undefined}
                  className={cx("flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-bold", on ? "text-sun-400" : "text-white/65")}>
                  <span className={cx("flex h-7 w-12 items-center justify-center rounded-full transition-colors", on && "bg-sun-400 text-ink")}><Icon className="size-5" aria-hidden /></span>
                  {short}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <footer className="bg-inkband mt-16 pb-16 text-white/70 lg:pb-0">
        <div className="seam" aria-hidden />
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Crest src={s?.logo_url} size={56} />
              <div>
                <p className="font-poster text-2xl uppercase text-white">{s?.name_en || "Bandhavya Trophy"}</p>
                <p className="font-kn text-sm text-sun-400">{s?.name_kn}</p>
              </div>
            </div>
            {s?.tagline_kn && <p className="font-kn mt-4 text-sm text-white">{s.tagline_kn}</p>}
            <p className="mt-2 text-sm">Organised by {s?.organiser_en || "MCC Juniors"}</p>
          </div>
          <div>
            <p className="font-poster mb-3 text-lg uppercase tracking-wide text-sun-400">Tournament</p>
            <ul className="space-y-2 text-sm">
              {NAV.map((item) => <li key={item.path}><a href={href(item.path, keep)} className="hover:text-white">{item.label}</a></li>)}
            </ul>
          </div>
          <div>
            <p className="font-poster mb-3 text-lg uppercase tracking-wide text-sun-400">Players</p>
            <ul className="space-y-2 text-sm">
              <li><a href={href("register")} className="hover:text-white">Player registration</a></li>
              <li><a href={href("status")} className="hover:text-white">Check registration status</a></li>
              {s?.scoring_url && <li><a href={s.scoring_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-white"><BarChart3 className="size-3.5" aria-hidden />Live scores</a></li>}
              {s?.instagram_url && <li><a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-white"><Instagram className="size-3.5" aria-hidden />{s.instagram_handle || "Instagram"}</a></li>}
            </ul>
          </div>
          {s && (
            <div>
              <p className="font-poster mb-3 text-lg uppercase tracking-wide text-sun-400">Venue & dates</p>
              <ul className="space-y-2 text-sm">
                <li className="flex gap-2"><CalendarDays className="mt-0.5 size-4 shrink-0 text-sun-400" aria-hidden />{formatDateRange(s)}</li>
                {s.venue && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-sun-400" aria-hidden />{s.venue}</li>}
                {s.format && <li className="flex gap-2"><Trophy className="mt-0.5 size-4 shrink-0 text-sun-400" aria-hidden />{s.format}</li>}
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
                  <span className="text-white/50">Seasons</span>
                  {config.seasons.map((x) => (
                    <a key={x.year} href={href(active, x.is_current ? undefined : x.year)} className={cx("rounded px-1.5 py-0.5 font-semibold hover:text-white", x.year === config.season && "bg-sun-400 text-ink hover:text-ink")}>
                      {x.year}
                    </a>
                  ))}
                </span>
              )}
              <a href={href("contact")} className="hover:text-white">Contact us</a>
              <a href={href("terms")} className="hover:text-white">Terms</a>
              <a href={href("refunds")} className="hover:text-white">Refunds</a>
              <a href={href("privacy")} className="hover:text-white">Privacy</a>
              <a href={href("admin")} className="hover:text-white">Organiser login</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
