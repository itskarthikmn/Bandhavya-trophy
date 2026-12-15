import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { ArrowRight, BarChart3, CalendarDays, Info, Instagram, MapPin, Medal, PlayCircle, Swords, Trophy } from "lucide-react";
import type { Match, Owner, PublicConfig, PublicPlayer, Team } from "../../shared/types";
import { Crest } from "../components/Layout";
import { MatchCard } from "../components/MatchCard";
import { TeamLogo } from "../components/Media";
import { PlayerCard } from "../components/PlayerCard";
import { SectionTitle, cx } from "../components/ui";
import { useSiteData } from "../lib/data";
import { formatDateRange, rupees } from "../lib/format";
import { href } from "../lib/router";
import { findTeam, ownerForTeam, playerForSlot, teamColors } from "../lib/teams";

function useCountdown(iso: string) {
  const target = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T07:00:00+05:30`).getTime() : NaN;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!Number.isFinite(target) || target < Date.now()) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [target]);
  if (!Number.isFinite(target) || target <= now) return null;
  const sec = Math.floor((target - now) / 1000);
  return { days: Math.floor(sec / 86400), hours: Math.floor((sec % 86400) / 3600), mins: Math.floor((sec % 3600) / 60), secs: sec % 60 };
}

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("glass rounded-3xl p-6 text-white shadow-[0_30px_70px_-30px_rgba(0,0,0,0.7)] sm:p-7", className)}>{children}</div>;
}

/** Data of the most recent finished season, shown while the new season has no results yet. */
interface PastSeason { config: PublicConfig; teams: Team[]; owners: Owner[]; players: PublicPlayer[] }

function usePastSeason(config: PublicConfig | null): PastSeason | null {
  const [data, setData] = useState<PastSeason | null>(null);
  const year = config && !config.settings.winners.champion
    ? config.seasons.map((x) => x.year).filter((y) => y < config.season).sort((a, b) => b - a)[0]
    : undefined;
  useEffect(() => {
    if (!year) { setData(null); return; }
    let alive = true;
    Promise.all([api.config(year), api.teams(year), api.owners(year), api.players(year)])
      .then(([c, t, o, p]) => alive && setData(c.settings.winners.champion ? { config: c, teams: t, owners: o, players: p } : null))
      .catch(() => alive && setData(null));
    return () => { alive = false; };
  }, [year]);
  return data;
}


const linkCls = "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-ink bg-[#fffdf8] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-ink hover:bg-sun-400";
const linkLight = "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-sun-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-sun-400 hover:bg-sun-400 hover:text-ink";
const btn = "shadow-print inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-ink px-5 text-sm font-extrabold uppercase tracking-wide transition-transform hover:-translate-y-0.5 active:translate-y-0";

/** The ground scoreboard: live score, champion, countdown, or the dates. */
function Scoreboard({ config, teams, owners, matches }: { config: PublicConfig; teams: Team[]; owners: Owner[]; matches: Match[] }) {
  const s = config.settings;
  const countdown = useCountdown(s.start_date);
  const live = matches.find((m) => m.status === "Live");
  const board = "scoreboard rise rounded-2xl p-4 sm:p-6";
  const heading = "font-poster text-center text-xl uppercase tracking-[0.15em] text-sun-400 sm:text-2xl";

  if (live) {
    return (
      <div className={board}>
        <p className={heading}><span className="mr-2 inline-block size-2.5 animate-pulse rounded-full bg-brand-500 align-middle" aria-hidden />Live · Match {live.matchNumber}</p>
        <div className="mt-4 space-y-2">
          {[[live.team1, live.team1Score, live.team1Overs], [live.team2, live.team2Score, live.team2Overs]].map(([n, sc, ov]) => (
            <div key={n} className="flex items-center justify-between gap-3 border-b border-white/15 pb-2">
              <span className="flex min-w-0 items-center gap-2.5"><TeamLogo name={n!} team={findTeam(teams, n!)} owner={ownerForTeam(owners, n!)} size={34} /><span className="font-poster text-lg uppercase leading-tight">{n}</span></span>
              <span className="plate font-poster rounded-md px-3 pt-3 pb-1 text-2xl tabular-nums">{sc || "—"}</span>
              {ov && <span className="sr-only">{ov} overs</span>}
            </div>
          ))}
        </div>
        <a href={href("matches", config.season === config.currentSeason ? undefined : config.season)} className={cx(linkLight, "mt-4")}>Full schedule <ArrowRight className="size-3.5" /></a>
      </div>
    );
  }

  if (s.winners.champion) {
    const t = s.winners.champion;
    return (
      <div className={cx(board, "text-center")}>
        <p className={heading}>Champions {config.season}</p>
        <div className="mt-4 flex justify-center"><span className="rounded-2xl bg-white p-1.5"><TeamLogo name={t} team={findTeam(teams, t)} owner={ownerForTeam(owners, t)} size={96} /></span></div>
        <p className="font-poster mt-3 text-4xl uppercase">{t}</p>
        {s.prizes[0]?.amount && <p className="mt-1 text-sm font-semibold text-white/75">{s.prizes[0].amount}</p>}
      </div>
    );
  }

  if (countdown) {
    const parts = [["Days", countdown.days], ["Hrs", countdown.hours], ["Min", countdown.mins], ["Sec", countdown.secs]] as const;
    return (
      <div className={board}>
        <p className={heading}>First ball in</p>
        <p className="font-kn text-center text-xs text-white/60">ಪಂದ್ಯಾವಳಿ ಆರಂಭಕ್ಕೆ</p>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3" role="timer" aria-label={`${countdown.days} days ${countdown.hours} hours to the first match`}>
          {parts.map(([label, v]) => (
            <div key={label} className="text-center">
              <div className="plate font-poster rounded-md pt-4 pb-1 text-4xl tabular-nums sm:text-6xl">{String(v).padStart(2, "0")}</div>
              <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex min-w-0 items-center justify-between border-t border-white/15 pt-3 text-xs font-semibold uppercase tracking-wider text-white/75">
          <span>{formatDateRange(s)}</span>
          {s.venue && <span className="ml-3 truncate text-sun-400">{s.venue.split(",")[0]}</span>}
        </div>
      </div>
    );
  }

  return null;
}

/** Scrolling festival ticker: latest results while there are matches, otherwise the key details. */
function Ticker({ items }: { items: string[] }) {
  if (!items.length) return null;
  const loop = [...items, ...items];
  return (
    <div className="ticker bleed overflow-hidden border-b-2 border-ink bg-ink py-2.5 text-sm font-bold text-white" aria-label="Latest news">
      <ul className="sr-only">{items.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="ticker-track" aria-hidden>
        {loop.map((t, i) => (
          <span key={i} className="flex items-center whitespace-nowrap">
            <span className="px-5">{t}</span>
            <span className="text-brand-500">●</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Key numbers printed on a ticket; skips anything still zero or unknown. */
function Facts({ items }: { items: { label: string; kn: string; value: string | number }[] }) {
  if (!items.length) return null;
  return (
    <section aria-label="Key facts" className="ticket rise relative z-10 -mt-10 shadow-[0_18px_40px_-22px_rgba(28,20,16,0.55)] sm:-mt-12">
      <dl className={cx("perf-x grid px-2 sm:px-3", items.length >= 4 ? "grid-cols-4" : items.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {items.map(({ label, kn, value }) => (
          <div key={label} className="min-w-0 px-1 py-4 text-center sm:px-3 sm:py-5">
            <dt className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-subtle sm:text-[10px] sm:tracking-[0.2em]">{label}<span className="font-kn hidden normal-case tracking-normal sm:inline"> · {kn}</span></dt>
            <dd className="font-poster mt-1 truncate text-xl text-ink sm:text-4xl">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Podium on an ink band: a yellow champion poster with a stamp, then 2nd and 3rd as tickets, then the squad. */
function Winners({ year, settings, teams, owners, squad, champion, seasonQ, isPast }: {
  year: number; settings: PublicConfig["settings"]; teams: Team[]; owners: Owner[]; squad: PublicPlayer[]; champion?: Team; seasonQ?: number; isPast: boolean;
}) {
  const w = settings.winners;
  const others = [
    { place: "2nd", label: "Runners-up", kn: "ದ್ವಿತೀಯ", team: w.runner_up, prize: settings.prizes[1]?.amount },
    { place: "3rd", label: "Third place", kn: "ತೃತೀಯ", team: w.third, prize: settings.prizes[2]?.amount },
  ].filter((p) => p.team);
  const teamHref = (name: string) => href(`teams/${encodeURIComponent(name)}`, seasonQ);

  return (
    <section className="bleed bg-inkband">
      <div className="seam" aria-hidden />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <SectionTitle light kn="ಪಂದ್ಯಾವಳಿ ಫಲಿತಾಂಶ" action={<a href={href("matches", seasonQ)} className={linkLight}>{year} results <ArrowRight className="size-3.5" /></a>}>
          {isPast ? `${year} hall of fame` : "Tournament results"}
        </SectionTitle>

        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <a href={teamHref(w.champion)} className="bg-poster group relative flex items-center gap-4 overflow-hidden rounded-2xl border-2 border-sun-400 p-5 text-ink sm:gap-6 sm:p-8">
            <Trophy className="pointer-events-none absolute -right-6 -bottom-6 size-40 text-ink/10 sm:size-56" aria-hidden />
            <span className="relative shrink-0 rounded-2xl border-2 border-ink bg-white p-1.5 shadow-print"><TeamLogo name={w.champion} team={findTeam(teams, w.champion)} owner={ownerForTeam(owners, w.champion)} size={92} /></span>
            <span className="relative min-w-0">
              <span className="stamp text-xs text-brand-600 sm:text-sm">Champions {year}</span>
              <span className="font-poster mt-2 block text-4xl leading-[0.95] uppercase sm:text-6xl">{w.champion}</span>
              {settings.prizes[0]?.amount && <span className="mt-2 block text-sm font-bold text-ink-soft">{settings.prizes[0].amount}</span>}
            </span>
          </a>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {others.map((p) => (
              <a key={p.place} href={teamHref(p.team)} className="ticket flex items-center gap-3 py-3 pr-5 pl-6 text-ink transition-transform hover:-translate-y-0.5">
                <span className="font-poster w-12 shrink-0 text-4xl text-brand-600">{p.place}</span>
                <span className="shrink-0 rounded-xl border border-line bg-white p-1"><TeamLogo name={p.team} team={findTeam(teams, p.team)} owner={ownerForTeam(owners, p.team)} size={44} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.18em] text-subtle">{p.label} · <span className="font-kn normal-case tracking-normal">{p.kn}</span></span>
                  <span className="font-poster block text-xl leading-tight uppercase">{p.team}</span>
                  {p.prize && <span className="block text-xs font-semibold text-muted">{p.prize}</span>}
                </span>
              </a>
            ))}
          </div>
        </div>

        {champion && squad.length > 0 && (
          <div className="mt-10">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="leading-none"><span className="font-kn block text-xs font-bold text-sun-400">ವಿಜೇತ ತಂಡ</span><span className="font-poster text-2xl uppercase text-white">Champion squad</span></p>
              <a href={teamHref(champion.name)} className={linkLight}>Full squad <ArrowRight className="size-3.5" /></a>
            </div>
            <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pt-2 pb-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0">
              {squad.slice(0, 5).map((p, i) => (
                <div key={p.id} className={cx("sticker w-36 shrink-0 snap-start overflow-hidden rounded-2xl transition-transform hover:rotate-0 sm:w-auto", i % 2 ? "rotate-2" : "-rotate-2")}>
                  <PlayerCard player={p} team={champion} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="seam" aria-hidden />
    </section>
  );
}

/** Teams as pennant flags in their own colours. */
function Pennants({ teams, owners, seasonQ }: { teams: Team[]; owners: Owner[]; seasonQ?: number }) {
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
      {teams.map((t, i) => {
        const { bg, fg } = teamColors(t, t.name);
        return (
          <a key={t.name} href={href(`teams/${encodeURIComponent(t.name)}`, seasonQ)}
            className={cx("group block transition-transform hover:-translate-y-1 hover:rotate-0", i % 3 === 0 ? "-rotate-1" : i % 3 === 1 ? "rotate-1" : "")}>
            <span className="mx-auto block h-2 w-[86%] rounded-t-md bg-ink" aria-hidden />
            <span className="pennant flex flex-col items-center px-2 pt-4 pb-9 text-center" style={{ background: bg, color: fg }}>
              <span className="rounded-full border-2 border-white/80 bg-white p-1"><TeamLogo name={t.name} team={t} owner={ownerForTeam(owners, t.name)} size={50} /></span>
              <span className="font-poster mt-2 line-clamp-2 text-sm leading-tight uppercase sm:text-base">{t.name}</span>
            </span>
          </a>
        );
      })}
    </div>
  );
}

export function HomePage() {
  const { config, players, teams, owners, matches } = useSiteData();
  const past = usePastSeason(config);
  if (!config) return null;
  const s = config.settings;
  const isCurrent = config.season === config.currentSeason;
  const seasonQ = isCurrent ? undefined : config.season;
  const regOpen = isCurrent && config.payment.mode !== "closed";
  const slotsLeft = Math.max(0, s.max_players - players.length);

  const live = matches.filter((m) => m.status === "Live");
  const upcoming = matches.filter((m) => m.status === "Upcoming").slice(0, 2);
  const recent = matches.filter((m) => m.status === "Completed").slice(-2).reverse();
  const spotlight = [...live, ...(live.length ? [] : upcoming), ...recent].slice(0, 4);

  // Champions: this season's if decided, otherwise last season's.
  const champ = s.winners.champion
    ? { year: config.season, settings: s, teams, owners, players, seasonQ }
    : past ? { year: past.config.season, settings: past.config.settings, teams: past.teams, owners: past.owners, players: past.players, seasonQ: past.config.season } : null;
  const championTeam = champ ? findTeam(champ.teams, champ.settings.winners.champion) : undefined;
  const championSquad = champ && championTeam ? championTeam.roster.map((e) => playerForSlot(e, champ.players)).filter((p): p is PublicPlayer => Boolean(p)) : [];
  const featured = players.filter((p) => p.photo_url).slice(0, 5);

  const teamCount = teams.length || s.team_count;
  const results = matches.filter((m) => m.status === "Completed" && m.resultSummary).slice(-6).reverse();
  const ticker = live.length
    ? live.map((m) => `LIVE · ${m.team1} ${m.team1Score || ""} v ${m.team2} ${m.team2Score || ""}`)
    : results.length
      ? results.map((m) => `Match ${m.matchNumber} · ${m.resultSummary}`)
      : [
          `${s.name_en} ${config.season}`,
          formatDateRange(s),
          s.venue,
          s.format,
          s.prize_pool && `Prize pool ${s.prize_pool}`,
          regOpen ? `Registration open · ${slotsLeft} places left` : isCurrent ? "Player registration opens soon" : "",
          s.instagram_handle && `Follow ${s.instagram_handle}`,
          champ && champ.year !== config.season ? `${champ.year} champions · ${champ.settings.winners.champion}` : "",
        ].filter((x): x is string => Boolean(x));
  const facts = [
    teamCount ? { label: "Teams", kn: "ತಂಡಗಳು", value: teamCount } : null,
    s.prize_pool ? { label: "Prize pool", kn: "ಬಹುಮಾನ", value: s.prize_pool } : null,
    players.length ? { label: "Players", kn: "ಆಟಗಾರರು", value: regOpen ? `${players.length}/${s.max_players}` : players.length } : null,
    matches.length ? { label: "Matches", kn: "ಪಂದ್ಯಗಳು", value: matches.length } : (s.start_date ? { label: "Dates", kn: "ದಿನಾಂಕ", value: formatDateRange(s).replace(/ \d{4}$/, "") } : null),
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* Hero poster */}
      <section className="bleed -mt-8">
        <div className="bg-poster relative overflow-hidden border-b-2 border-ink">
          <div className="ball pointer-events-none absolute -top-24 -right-28 size-72 opacity-90 sm:size-[26rem] lg:-top-32 lg:-right-24 lg:size-[34rem]" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pt-7 pb-16 sm:px-6 sm:pt-12 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:pt-14 lg:pb-16">
            <div className="rise">
              <div className="flex items-center gap-3">
                <Crest src={s.logo_url} size={54} />
                <span className="stamp bg-[#fffdf8]/60 text-[10px] text-brand-600 sm:text-xs">{s.organiser_en} presents</span>
              </div>
              <h1 className="mt-5">
                <span className="sr-only">{s.name_en} {config.season}</span>
                <span className="font-kn block text-5xl leading-[1.2] font-black text-ink sm:text-7xl" aria-hidden>{s.name_kn}</span>
                <span className="font-poster text-outline block text-[6.5rem] leading-[0.9] sm:text-[10rem]" aria-hidden>{config.season}</span>
              </h1>
              <p className="font-poster mt-2 text-xl uppercase tracking-wide text-ink sm:text-2xl">{s.name_en}{s.edition_en ? <span className="text-brand-600"> · {s.edition_en}</span> : null}</p>
              {s.tagline_kn && <p className="font-kn mt-2 text-sm font-semibold text-ink-soft sm:text-base">{s.tagline_kn}</p>}

              <ul className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-ink sm:text-sm">
                <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-[#fffdf8] px-3 py-1"><CalendarDays className="size-4 text-brand-600" aria-hidden />{formatDateRange(s)}</li>
                {s.venue && <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-[#fffdf8] px-3 py-1"><MapPin className="size-4 text-brand-600" aria-hidden />{s.venue}</li>}
                {s.format && <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-[#fffdf8] px-3 py-1"><Swords className="size-4 text-brand-600" aria-hidden />{s.format}</li>}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                {regOpen ? (
                  <a href={href("register")} className={cx(btn, "bg-brand-600 text-white")}>Register as a player <ArrowRight className="size-4" /></a>
                ) : isCurrent && s.instagram_url ? (
                  <a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className={cx(btn, "bg-ink text-sun-400")}><Instagram className="size-4" aria-hidden /> Get registration updates</a>
                ) : null}
                <a href={href("matches", seasonQ)} className={cx(btn, "bg-[#fffdf8] text-ink")}>Fixtures & results</a>
              </div>
              {isCurrent && !regOpen && <p className="mt-3 text-xs font-semibold text-ink-soft">Player registration opens soon — follow us to hear first.</p>}
            </div>
            <Scoreboard config={config} teams={teams} owners={owners} matches={matches} />
          </div>
        </div>
        <Ticker items={ticker} />
        <div className="seam" aria-hidden />
      </section>

      <Facts items={facts} />

      {s.notice && (
        <div role="note" className="flex gap-3 rounded-2xl border-2 border-dashed border-brand-600 bg-[#fffdf8] px-4 py-3.5 text-sm text-ink sm:px-5">
          <Info className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden />
          <p><span className="font-extrabold uppercase tracking-wide text-brand-600">Important · </span>{s.notice}</p>
        </div>
      )}

      {regOpen && (
        <section className="bg-redband shadow-print relative overflow-hidden rounded-2xl border-2 border-ink px-5 py-8 sm:px-10">
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-kn text-sm font-bold text-sun-400">ನೋಂದಣಿ ಆರಂಭ</p>
              <p className="font-poster text-4xl leading-none uppercase sm:text-5xl">Registration is open</p>
              <p className="mt-2 text-sm text-white/90">Entry fee {rupees(config.payment.fee)} · {slotsLeft} of {s.max_players} places left · Player number on payment</p>
            </div>
            <a href={href("register")} className={cx(btn, "shrink-0 bg-sun-400 text-ink")}>Register now <ArrowRight className="size-4" /></a>
          </div>
        </section>
      )}

      {spotlight.length > 0 && (
        <section>
          <SectionTitle kn={live.length ? "ನೇರ ಪ್ರಸಾರ" : "ಪಂದ್ಯಗಳು"} action={<a href={href("matches", seasonQ)} className={linkCls}>All matches <ArrowRight className="size-3.5" /></a>}>
            {live.length ? "Live now" : upcoming.length ? "Next up" : "Latest results"}
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            {spotlight.map((m) => <MatchCard key={m.matchNumber} match={m} teams={teams} owners={owners} />)}
          </div>
        </section>
      )}

      {champ && champ.settings.winners.champion && (
        <Winners year={champ.year} settings={champ.settings} teams={champ.teams} owners={champ.owners}
          squad={championSquad} champion={championTeam} seasonQ={champ.seasonQ} isPast={champ.year !== config.season} />
      )}

      {teams.length > 0 && (
        <section>
          <SectionTitle kn="ಫ್ರಾಂಚೈಸ್ ತಂಡಗಳು" action={<a href={href("teams", seasonQ)} className={linkCls}>All teams <ArrowRight className="size-3.5" /></a>}>
            The {teams.length} teams
          </SectionTitle>
          <Pennants teams={teams} owners={owners} seasonQ={seasonQ} />
        </section>
      )}

      {featured.length > 0 && (
        <section>
          <SectionTitle kn="ಆಟಗಾರರು" action={<a href={href("players", seasonQ)} className={linkCls}>All {players.length} <ArrowRight className="size-3.5" /></a>}>
            {regOpen ? "Registered players" : "Players"}
          </SectionTitle>
          <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pt-2 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {featured.map((p, i) => {
              const t = teams.find((x) => x.roster.some((e) => playerForSlot(e, [p])));
              return <div key={p.id} className={cx("sticker w-36 shrink-0 snap-start overflow-hidden rounded-2xl sm:w-auto", i % 2 ? "rotate-1" : "-rotate-1")}><PlayerCard player={p} team={t} /></div>;
            })}
          </div>
        </section>
      )}

      {(s.prizes.length > 0 || s.streams.some((x) => x.url) || s.scoring_url) && (
        <section className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          {s.prizes.length > 0 && (
            <div>
              <SectionTitle kn="ಬಹುಮಾನಗಳು" action={s.prize_pool ? <span className="text-sm font-semibold text-muted">Total <span className="font-poster text-xl text-ink">{s.prize_pool}</span></span> : undefined}>Prize money</SectionTitle>
              <div className="space-y-3">
                {s.prizes.map((p, i) => (
                  <div key={p.label} className={cx("ticket flex items-center gap-4 py-3.5 pr-6 pl-6", i === 0 && "!bg-sun-400")}>
                    <span className="font-poster w-10 shrink-0 text-3xl text-brand-600">{i + 1}<span className="text-base">{["st", "nd", "rd"][i] || "th"}</span></span>
                    <span className="min-w-0 flex-1 border-l-2 border-dashed border-ink/20 pl-4">
                      <span className="block text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">{p.label}</span>
                      <span className="font-poster block text-2xl leading-tight text-ink">{p.amount}</span>
                    </span>
                    {i === 0 ? <Trophy className="size-7 shrink-0 text-ink" aria-hidden /> : <Medal className="size-6 shrink-0 text-subtle" aria-hidden />}
                  </div>
                ))}
              </div>
            </div>
          )}
          {(s.streams.some((x) => x.url) || s.scoring_url) && (
            <div>
              <SectionTitle kn="ನೇರ ಪ್ರಸಾರ">Watch & follow</SectionTitle>
              <div className="space-y-3">
                {s.streams.filter((x) => x.url).map((x) => (
                  <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer" className="shadow-print-sm flex items-center justify-between gap-3 rounded-xl border-2 border-ink bg-[#fffdf8] px-4 py-3 text-sm transition-transform hover:-translate-y-0.5">
                    <span className="inline-flex items-center gap-3 font-bold"><span className="rounded-lg bg-brand-600 p-1.5"><PlayCircle className="size-4 text-white" aria-hidden /></span>{x.label}</span>
                    <span className="text-xs font-semibold text-subtle">{s.stream_partner || "YouTube"}</span>
                  </a>
                ))}
                {s.scoring_url && (
                  <a href={s.scoring_url} target="_blank" rel="noopener noreferrer" className="shadow-print-sm flex items-center justify-between gap-3 rounded-xl border-2 border-ink bg-[#fffdf8] px-4 py-3 text-sm transition-transform hover:-translate-y-0.5">
                    <span className="inline-flex items-center gap-3 font-bold"><span className="rounded-lg bg-board p-1.5"><BarChart3 className="size-4 text-white" aria-hidden /></span>Ball-by-ball scorecards</span>
                    <span className="text-xs font-semibold text-subtle">{s.scoring_partner}</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
