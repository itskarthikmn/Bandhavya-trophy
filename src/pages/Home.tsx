import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { ArrowRight, BarChart3, CalendarDays, Info, MapPin, Medal, PlayCircle, Shield, Swords, Trophy, Users, Wallet } from "lucide-react";
import type { Match, Owner, PublicConfig, PublicPlayer, Team } from "../../shared/types";
import { Crest } from "../components/Layout";
import { MatchCard } from "../components/MatchCard";
import { TeamLogo } from "../components/Media";
import { PlayerCard } from "../components/PlayerCard";
import { Alert, SectionTitle, Stat, cx } from "../components/ui";
import { useSiteData } from "../lib/data";
import { formatDateRange, rupees } from "../lib/format";
import { href } from "../lib/router";
import { findTeam, ownerForTeam, playerForSlot } from "../lib/teams";
import { TeamGrid } from "../components/TeamGrid";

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
  return <div className={cx("rounded-3xl border border-line bg-white p-6 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35)] sm:p-7", className)}>{children}</div>;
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

function HeroPanel({ config, teams, owners, matches }: { config: PublicConfig; teams: Team[]; owners: Owner[]; matches: Match[] }) {
  const s = config.settings;
  const countdown = useCountdown(s.start_date);
  const live = matches.find((m) => m.status === "Live");
  const seasonQ = config.season === config.currentSeason ? undefined : config.season;

  if (live) {
    return (
      <Panel>
        <p className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
          <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden /> Live now
        </p>
        <p className="mt-3 text-sm text-muted">Match {live.matchNumber} · {live.stageNameEn}</p>
        {[[live.team1, live.team1Score, live.team1Overs], [live.team2, live.team2Score, live.team2Overs]].map(([n, sc, ov]) => (
          <div key={n} className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-soft px-3 py-2.5">
            <span className="flex min-w-0 items-center gap-3"><TeamLogo name={n!} team={findTeam(teams, n!)} owner={ownerForTeam(owners, n!)} size={36} /><span className="truncate font-semibold">{n}</span></span>
            <span className="font-display text-xl font-extrabold tabular-nums">{sc || "—"}{ov && <span className="ml-1 text-xs font-medium text-subtle">{ov} ov</span>}</span>
          </div>
        ))}
        <a href={href("matches", seasonQ)} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline">Full schedule <ArrowRight className="size-4" /></a>
      </Panel>
    );
  }

  if (s.winners.champion) {
    const t = s.winners.champion;
    return (
      <Panel className="text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-700"><Trophy className="size-3.5" aria-hidden /> Champions {config.season}</p>
        <div className="mt-5 flex justify-center"><TeamLogo name={t} team={findTeam(teams, t)} owner={ownerForTeam(owners, t)} size={112} /></div>
        <p className="font-display mt-4 text-3xl font-extrabold text-ink">{t}</p>
        {s.prizes[0]?.amount && <p className="mt-1 text-sm font-semibold text-muted">{s.prizes[0].amount}</p>}
      </Panel>
    );
  }

  if (countdown) {
    const parts = [["Days", countdown.days], ["Hours", countdown.hours], ["Mins", countdown.mins], ["Secs", countdown.secs]] as const;
    return (
      <Panel className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">First ball in</p>
        <p className="font-kn text-sm text-subtle">ಪಂದ್ಯಾವಳಿ ಆರಂಭಕ್ಕೆ</p>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {parts.map(([label, v]) => (
            <div key={label} className="rounded-2xl bg-soft py-4">
              <p className="font-display text-3xl font-extrabold tabular-nums text-ink sm:text-4xl">{String(v).padStart(2, "0")}</p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-subtle">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm font-medium text-muted">{formatDateRange(s)}{s.venue && ` · ${s.venue}`}</p>
      </Panel>
    );
  }

  return (
    <Panel className="text-center">
      <Trophy className="mx-auto size-14 text-gold-500" aria-hidden />
      <p className="font-display mt-3 text-xl font-extrabold">{s.prize_pool ? `${s.prize_pool} prize pool` : "Season " + config.season}</p>
      <p className="mt-1 text-sm text-muted">{formatDateRange(s)}</p>
    </Panel>
  );
}

const linkCls = "inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline";

function Podium({ settings, teams, owners }: { settings: PublicConfig["settings"]; teams: Team[]; owners: Owner[] }) {
  const podium = [
    { place: "Runners-up", kn: "ದ್ವಿತೀಯ", team: settings.winners.runner_up, prize: settings.prizes[1]?.amount, rank: 2 },
    { place: "Champions", kn: "ಪ್ರಥಮ", team: settings.winners.champion, prize: settings.prizes[0]?.amount, rank: 1 },
    { place: "Third place", kn: "ತೃತೀಯ", team: settings.winners.third, prize: settings.prizes[2]?.amount, rank: 3 },
  ].filter((p) => p.team);
  return (
    <div className="grid items-end gap-4 md:grid-cols-3">
      {podium.map((p) => {
        const first = p.rank === 1;
        return (
          <div key={p.place} className={cx("relative rounded-3xl border bg-white px-5 text-center", first ? "order-first border-gold-400 pt-8 pb-9 shadow-[0_24px_50px_-28px_rgba(168,122,31,0.6)] md:order-none" : "border-line pt-6 pb-7")}>
            <span className={cx("mx-auto flex size-11 items-center justify-center rounded-full", first ? "bg-sun-400 text-ink" : p.rank === 2 ? "bg-slate-100 text-slate-600" : "bg-amber-50 text-amber-700")}>
              {first ? <Trophy className="size-5" aria-hidden /> : <Medal className="size-5" aria-hidden />}
            </span>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-subtle">{p.place} <span className="font-kn normal-case tracking-normal">· {p.kn}</span></p>
            <div className="mt-4 flex justify-center"><TeamLogo name={p.team} team={findTeam(teams, p.team)} owner={ownerForTeam(owners, p.team)} size={first ? 96 : 72} /></div>
            <p className={cx("font-display mt-3 font-extrabold text-ink", first ? "text-2xl" : "text-lg")}>{p.team}</p>
            {p.prize && <p className="mt-1 text-sm font-semibold text-muted">{p.prize}</p>}
          </div>
        );
      })}
    </div>
  );
}

function Strip({ children }: { children: React.ReactNode }) {
  return <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">{children}</div>;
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
  const shown = new Set(championSquad.slice(0, 5).map((p) => p.id));
  const featured = players.filter((p) => p.photo_url && !shown.has(p.id)).slice(0, 5);

  const chip = "inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-ink";

  return (
    <div className="space-y-20">
      {/* Hero */}
      <section className="bleed bg-hero -mt-8 border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.35fr_1fr] lg:py-20">
          <div>
            <div className="flex items-center gap-4">
              <Crest src={s.logo_url} size={72} />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600 sm:text-sm">{s.organiser_en} presents</p>
                {s.edition_en && <p className="mt-1.5 inline-block rounded-full bg-soft px-2.5 py-0.5 text-xs font-semibold text-muted">{s.edition_en}</p>}
              </div>
            </div>
            <h1 className="mt-8">
              <span className="font-kn block text-5xl leading-[1.2] font-black text-ink sm:text-7xl">{s.name_kn} <span className="text-brand-600">{config.season}</span></span>
              <span className="font-display mt-2 block text-lg font-extrabold uppercase tracking-[0.12em] text-subtle sm:text-2xl">{s.name_en} {config.season}</span>
            </h1>
            {s.tagline_kn && <p className="font-kn mt-4 text-base text-muted">{s.tagline_kn}</p>}
            <div className="mt-7 flex flex-wrap gap-2">
              <span className={chip}><CalendarDays className="size-4 text-brand-600" aria-hidden />{formatDateRange(s)}</span>
              {s.venue && <span className={chip}><MapPin className="size-4 text-brand-600" aria-hidden />{s.venue}</span>}
              {s.format && <span className={chip}><Swords className="size-4 text-brand-600" aria-hidden />{s.format}</span>}
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              {regOpen ? (
                <a href={href("register")} className="inline-flex h-13 items-center gap-2 rounded-full bg-brand-600 px-7 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_12px_24px_-10px_rgba(208,17,43,0.7)] hover:bg-brand-700">
                  Register as a player <ArrowRight className="size-4" />
                </a>
              ) : isCurrent ? (
                <span className="inline-flex h-13 items-center gap-2 rounded-full bg-sun-100 px-6 text-sm font-bold text-ink">Registration opens soon</span>
              ) : null}
              <a href={href("matches", seasonQ)} className="inline-flex h-13 items-center gap-2 rounded-full border border-line bg-white px-6 text-sm font-bold uppercase tracking-wide text-ink hover:border-ink/30">
                Fixtures & results
              </a>
            </div>
          </div>
          <HeroPanel config={config} teams={teams} owners={owners} matches={matches} />
        </div>
      </section>

      {/* Key figures */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<Users />} label="Players" kn="ಆಟಗಾರರು" value={`${players.length}${isCurrent && regOpen ? ` / ${s.max_players}` : ""}`} />
        <Stat icon={<Shield />} label="Teams" kn="ತಂಡಗಳು" value={teams.length || s.team_count} />
        <Stat icon={<Wallet />} label="Prize pool" kn="ಬಹುಮಾನ ಮೊತ್ತ" value={s.prize_pool || "—"} />
        <Stat icon={<Swords />} label="Matches" kn="ಪಂದ್ಯಗಳು" value={matches.length || "TBA"} />
      </section>

      {regOpen && (
        <section className="relative overflow-hidden rounded-3xl bg-brand-600 px-6 py-9 text-white sm:px-10">
          <Trophy className="pointer-events-none absolute -right-6 -bottom-8 size-48 text-white/10" aria-hidden />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Registration open · ನೋಂದಣಿ ಆರಂಭ</p>
              <p className="font-display mt-1 text-3xl font-extrabold">Play in the {s.name_en} {config.season}</p>
              <p className="mt-2 text-sm text-white/85">Entry fee {rupees(config.payment.fee)} · {slotsLeft} of {s.max_players} places left · Pay online and get your player number</p>
            </div>
            <a href={href("register")} className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-extrabold uppercase tracking-wide text-brand-700 hover:bg-brand-50">
              Register now <ArrowRight className="size-4" />
            </a>
          </div>
        </section>
      )}

      {/* Results (this season, or last season while the new one is being set up) */}
      {champ && (
        <section>
          <SectionTitle kn="ಪಂದ್ಯಾವಳಿ ಫಲಿತಾಂಶ" action={champ.year !== config.season ? <a href={href("matches", champ.seasonQ)} className={linkCls}>{champ.year} results <ArrowRight className="size-4" /></a> : undefined}>
            {champ.year !== config.season ? `Last season · ${champ.year} winners` : "Tournament results"}
          </SectionTitle>
          <Podium settings={champ.settings} teams={champ.teams} owners={champ.owners} />
        </section>
      )}

      {champ && championTeam && championSquad.length > 0 && (
        <section>
          <SectionTitle kn="ವಿಜೇತ ತಂಡ" action={<a href={href(`teams/${encodeURIComponent(championTeam.name)}`, champ.seasonQ)} className={linkCls}>Full squad <ArrowRight className="size-4" /></a>}>
            {champ.year} champions · {championTeam.name}
          </SectionTitle>
          <Strip>
            {championSquad.slice(0, 5).map((p) => <div key={p.id} className="w-40 shrink-0 snap-start sm:w-auto"><PlayerCard player={p} team={championTeam} /></div>)}
          </Strip>
        </section>
      )}

      {featured.length > 0 && (
        <section>
          <SectionTitle kn="ಆಟಗಾರರು" action={<a href={href("players", seasonQ)} className={linkCls}>All {players.length} players <ArrowRight className="size-4" /></a>}>
            {regOpen ? "Registered players" : "The players"}
          </SectionTitle>
          <Strip>
            {featured.map((p) => {
              const t = teams.find((x) => x.roster.some((e) => playerForSlot(e, [p])));
              return <div key={p.id} className="w-40 shrink-0 snap-start sm:w-auto"><PlayerCard player={p} team={t} /></div>;
            })}
          </Strip>
        </section>
      )}

      {spotlight.length > 0 && (
        <section>
          <SectionTitle kn={live.length ? "ನೇರ ಪ್ರಸಾರ" : "ಪಂದ್ಯಗಳು"} action={<a href={href("matches", seasonQ)} className={linkCls}>All matches <ArrowRight className="size-4" /></a>}>
            {live.length ? "Live now" : upcoming.length ? "Fixtures & results" : "Latest results"}
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            {spotlight.map((m) => <MatchCard key={m.matchNumber} match={m} teams={teams} owners={owners} />)}
          </div>
        </section>
      )}

      {teams.length > 0 && (
        <section>
          <SectionTitle kn="ಫ್ರಾಂಚೈಸ್ ತಂಡಗಳು" action={<a href={href("teams", seasonQ)} className={linkCls}>All teams <ArrowRight className="size-4" /></a>}>
            The teams
          </SectionTitle>
          <TeamGrid teams={teams} owners={owners} players={players} seasonQ={seasonQ} />
        </section>
      )}

      {(s.prizes.length > 0 || s.streams.some((x) => x.url) || s.scoring_url) && (
        <section className="bleed bg-soft">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.3fr_1fr]">
            {s.prizes.length > 0 && (
              <div>
                <SectionTitle kn="ಬಹುಮಾನಗಳು">Prize money</SectionTitle>
                {s.prize_pool && <p className="-mt-3 mb-5 text-sm text-muted">Total prize pool <span className="font-display text-lg font-extrabold text-ink">{s.prize_pool}</span></p>}
                <div className="grid gap-3 sm:grid-cols-3">
                  {s.prizes.map((p, i) => (
                    <div key={p.label} className={cx("rounded-2xl border bg-white p-5", i === 0 ? "border-gold-400" : "border-line")}>
                      {i === 0 ? <Trophy className="size-6 text-gold-500" aria-hidden /> : <Medal className="size-6 text-subtle" aria-hidden />}
                      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-subtle">{p.label}</p>
                      <p className="font-display mt-1 text-lg font-extrabold text-ink">{p.amount}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(s.streams.some((x) => x.url) || s.scoring_url) && (
              <div>
                <SectionTitle kn="ನೇರ ಪ್ರಸಾರ">Watch & follow</SectionTitle>
                <div className="space-y-2">
                  {s.streams.filter((x) => x.url).map((x) => (
                    <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 text-sm hover:border-brand-600">
                      <span className="inline-flex items-center gap-3 font-semibold"><span className="rounded-lg bg-brand-600 p-1.5"><PlayCircle className="size-4 text-white" aria-hidden /></span>{x.label}</span>
                      <span className="text-xs text-subtle">{s.stream_partner || "YouTube"}</span>
                    </a>
                  ))}
                  {s.scoring_url && (
                    <a href={s.scoring_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 text-sm hover:border-brand-600">
                      <span className="inline-flex items-center gap-3 font-semibold"><span className="rounded-lg bg-ink p-1.5"><BarChart3 className="size-4 text-white" aria-hidden /></span>Ball-by-ball scorecards</span>
                      <span className="text-xs text-subtle">{s.scoring_partner}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {s.notice && (
        <Alert tone="info" title="Important">
          <span className="inline-flex gap-2"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />{s.notice}</span>
        </Alert>
      )}
    </div>
  );
}
