import { useEffect, useState } from "react";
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
  return <div className={cx("rounded-2xl border border-white/15 bg-white/[0.06] p-6 shadow-2xl backdrop-blur", className)}>{children}</div>;
}

function HeroPanel({ config, teams, owners, matches }: { config: PublicConfig; teams: Team[]; owners: Owner[]; matches: Match[] }) {
  const s = config.settings;
  const countdown = useCountdown(s.start_date);
  const live = matches.find((m) => m.status === "Live");
  const seasonQ = config.season === config.currentSeason ? undefined : config.season;

  if (s.winners.champion) {
    const t = s.winners.champion;
    return (
      <Panel className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">Champions {config.season}</p>
        <p className="font-kn text-sm text-gold-100/80">ವಿಜೇತರು</p>
        <div className="relative mx-auto mt-5 w-fit">
          <Trophy className="absolute -top-4 left-1/2 size-8 -translate-x-1/2 text-gold-400 drop-shadow" aria-hidden />
          <div className="rounded-2xl bg-white p-3 pt-6 shadow-xl"><TeamLogo name={t} team={findTeam(teams, t)} owner={ownerForTeam(owners, t)} size={88} /></div>
        </div>
        <p className="font-display mt-4 text-2xl font-extrabold text-white">{t}</p>
        {s.prizes[0]?.amount && <p className="mt-1 text-sm font-semibold text-gold-400">{s.prizes[0].amount}</p>}
        <div className="mt-5 grid grid-cols-2 gap-2 text-left text-sm">
          {s.winners.runner_up && <div className="rounded-lg bg-white/5 px-3 py-2"><p className="text-[11px] uppercase tracking-wider text-navy-100/70">Runners-up</p><p className="font-semibold text-white">{s.winners.runner_up}</p></div>}
          {s.winners.third && <div className="rounded-lg bg-white/5 px-3 py-2"><p className="text-[11px] uppercase tracking-wider text-navy-100/70">Third place</p><p className="font-semibold text-white">{s.winners.third}</p></div>}
        </div>
      </Panel>
    );
  }

  if (live) {
    return (
      <Panel>
        <p className="inline-flex items-center gap-2 rounded-full bg-danger px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
          <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden /> Live now
        </p>
        <p className="mt-3 text-sm text-navy-100">Match {live.matchNumber} · {live.stageNameEn}</p>
        {[[live.team1, live.team1Score, live.team1Overs], [live.team2, live.team2Score, live.team2Overs]].map(([n, sc, ov]) => (
          <div key={n} className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2.5">
            <span className="flex min-w-0 items-center gap-3"><TeamLogo name={n!} team={findTeam(teams, n!)} owner={ownerForTeam(owners, n!)} size={36} /><span className="truncate font-semibold">{n}</span></span>
            <span className="font-display text-xl font-extrabold tabular-nums">{sc || "—"}{ov && <span className="ml-1 text-xs font-medium text-navy-100">{ov} ov</span>}</span>
          </div>
        ))}
        <a href={href("matches", seasonQ)} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-gold-400 hover:underline">Full schedule <ArrowRight className="size-4" /></a>
      </Panel>
    );
  }

  if (countdown) {
    const parts = [["Days", countdown.days], ["Hours", countdown.hours], ["Mins", countdown.mins], ["Secs", countdown.secs]] as const;
    return (
      <Panel className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">First ball in</p>
        <p className="font-kn text-sm text-gold-100/80">ಪಂದ್ಯಾವಳಿ ಆರಂಭಕ್ಕೆ</p>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {parts.map(([label, v]) => (
            <div key={label} className="rounded-xl border border-gold-500/30 bg-navy-950/60 py-3">
              <p className="font-display text-3xl font-extrabold tabular-nums text-white sm:text-4xl">{String(v).padStart(2, "0")}</p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-400">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm text-navy-100">{formatDateRange(s)}{s.venue && ` · ${s.venue}`}</p>
      </Panel>
    );
  }

  return (
    <Panel className="text-center">
      <Trophy className="mx-auto size-14 text-gold-400" aria-hidden />
      <p className="font-display mt-3 text-xl font-extrabold">{s.prize_pool ? `${s.prize_pool} prize pool` : "Season " + config.season}</p>
      <p className="mt-1 text-sm text-navy-100">{formatDateRange(s)}</p>
    </Panel>
  );
}

export function HomePage() {
  const { config, players, teams, owners, matches } = useSiteData();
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

  const podium = [
    { place: "Runners-up", kn: "ದ್ವಿತೀಯ", team: s.winners.runner_up, prize: s.prizes[1]?.amount, rank: 2 },
    { place: "Champions", kn: "ಪ್ರಥಮ", team: s.winners.champion, prize: s.prizes[0]?.amount, rank: 1 },
    { place: "Third place", kn: "ತೃತೀಯ", team: s.winners.third, prize: s.prizes[2]?.amount, rank: 3 },
  ].filter((p) => p.team);

  const championTeam = s.winners.champion ? findTeam(teams, s.winners.champion) : undefined;
  const championSquad = championTeam ? championTeam.roster.map((e) => playerForSlot(e, players)).filter((p): p is PublicPlayer => Boolean(p)) : [];
  // Players with photos first, newest registrations last; skip the champions shown above.
  const shown = new Set(championSquad.slice(0, 5).map((p) => p.id));
  const featured = players.filter((p) => p.photo_url && !shown.has(p.id)).slice(0, 6);

  const chip = "inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-sm text-navy-100";

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="bleed bg-stadium relative -mt-8 overflow-hidden text-white">
        <Trophy className="pointer-events-none absolute -right-16 -bottom-20 size-[420px] text-white/[0.03]" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-24 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:pt-16 lg:pb-28">
          <div>
            <div className="flex items-center gap-5">
              <Crest src={s.logo_url} size={104} className="hidden sm:inline-flex" />
              <Crest src={s.logo_url} size={72} className="sm:hidden" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400 sm:text-sm">{s.organiser_en} presents</p>
                {s.edition_en && <p className="mt-2 inline-block rounded-md border border-gold-500/50 bg-gold-500/10 px-2.5 py-1 text-xs font-semibold text-gold-100">{s.edition_en}</p>}
              </div>
            </div>
            <h1 className="mt-7">
              <span className="font-kn text-gold-gradient block text-4xl leading-[1.25] font-black sm:text-6xl">{s.name_kn} {config.season}</span>
              <span className="font-display mt-1 block text-xl font-extrabold uppercase tracking-[0.08em] text-white sm:text-3xl">{s.name_en} {config.season}</span>
            </h1>
            {s.tagline_kn && <p className="font-kn mt-3 text-sm text-gold-100/80 sm:text-base">✦ {s.tagline_kn}</p>}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className={chip}><CalendarDays className="size-4 text-gold-400" aria-hidden />{formatDateRange(s)}</span>
              {s.venue && <span className={chip}><MapPin className="size-4 text-gold-400" aria-hidden />{s.venue}</span>}
              {s.format && <span className={chip}><Swords className="size-4 text-gold-400" aria-hidden />{s.format}</span>}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {regOpen ? (
                <a href={href("register")} className="bg-gold-gradient inline-flex h-12 items-center gap-2 rounded-lg px-6 text-sm font-extrabold uppercase tracking-wide text-navy-950 shadow-lg hover:brightness-105">
                  Register as a player <ArrowRight className="size-4" />
                </a>
              ) : null}
              <a href={href("matches", seasonQ)} className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/30 px-6 text-sm font-bold uppercase tracking-wide text-white hover:bg-white/10">
                Fixtures & results
              </a>
              <a href={href("teams", seasonQ)} className="inline-flex h-12 items-center gap-2 rounded-lg px-4 text-sm font-bold uppercase tracking-wide text-gold-400 hover:text-gold-100">
                Teams <ArrowRight className="size-4" />
              </a>
            </div>
          </div>
          <HeroPanel config={config} teams={teams} owners={owners} matches={matches} />
        </div>
      </section>

      {/* Key figures */}
      <section className="relative z-10 -mt-[104px] grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<Users />} label="Players" kn="ಆಟಗಾರರು" value={`${players.length}${isCurrent && regOpen ? ` / ${s.max_players}` : ""}`} />
        <Stat icon={<Shield />} label="Teams" kn="ತಂಡಗಳು" value={teams.length || s.team_count} />
        <Stat icon={<Wallet />} label="Prize pool" kn="ಬಹುಮಾನ ಮೊತ್ತ" value={s.prize_pool || "—"} />
        <Stat icon={<Swords />} label="Matches" kn="ಪಂದ್ಯಗಳು" value={matches.length || "TBA"} />
      </section>

      {regOpen && (
        <section className="bg-gold-gradient relative overflow-hidden rounded-2xl px-6 py-7 text-navy-950 shadow-card sm:px-8">
          <Trophy className="pointer-events-none absolute -right-6 -top-6 size-40 text-navy-950/10" aria-hidden />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em]">Registration open · ನೋಂದಣಿ ಆರಂಭ</p>
              <p className="font-display mt-1 text-2xl font-extrabold">Play in the {s.name_en} {config.season}</p>
              <p className="mt-1 text-sm font-medium text-navy-900/80">Entry fee {rupees(config.payment.fee)} · {slotsLeft} of {s.max_players} places left · Pay online and get your player number</p>
            </div>
            <a href={href("register")} className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-navy-900 px-6 text-sm font-bold uppercase tracking-wide text-white hover:bg-navy-800">
              Register now <ArrowRight className="size-4" />
            </a>
          </div>
        </section>
      )}

      {/* Podium */}
      {podium.length > 0 && (
        <section>
          <SectionTitle kn="ಪಂದ್ಯಾವಳಿ ಫಲಿತಾಂಶ">Tournament results</SectionTitle>
          <div className="grid items-end gap-4 md:grid-cols-3">
            {podium.map((p) => {
              const first = p.rank === 1;
              return (
                <div key={p.place} className={cx("shadow-card relative overflow-hidden rounded-2xl text-center", first ? "bg-stadium order-first border-2 border-gold-500 text-white md:order-none" : "border border-line bg-white")}>
                  <div className={cx("px-5 pt-6", first ? "pb-8" : "pb-6")}>
                    <span className={cx("mx-auto flex size-10 items-center justify-center rounded-full font-display text-lg font-black", first ? "bg-gold-gradient text-navy-950" : p.rank === 2 ? "bg-slate-200 text-slate-700" : "bg-amber-100 text-amber-800")}>
                      {first ? <Trophy className="size-5" aria-hidden /> : <Medal className="size-5" aria-hidden />}
                    </span>
                    <p className={cx("mt-3 text-xs font-bold uppercase tracking-[0.2em]", first ? "text-gold-400" : "text-gold-700")}>{p.place}</p>
                    <p className={cx("font-kn text-xs", first ? "text-gold-100/70" : "text-subtle")}>{p.kn}</p>
                    <div className="mt-4 flex justify-center"><TeamLogo name={p.team} team={findTeam(teams, p.team)} owner={ownerForTeam(owners, p.team)} size={first ? 84 : 64} /></div>
                    <p className={cx("font-display mt-3 font-extrabold", first ? "text-2xl" : "text-lg text-navy-900")}>{p.team}</p>
                    {p.prize && <p className={cx("mt-1 text-sm font-semibold", first ? "text-gold-400" : "text-muted")}>{p.prize}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Champions squad */}
      {championTeam && championSquad.length > 0 && (
        <section>
          <SectionTitle kn="ವಿಜೇತ ತಂಡ" action={<a href={href(`teams/${encodeURIComponent(championTeam.name)}`, seasonQ)} className="inline-flex items-center gap-1 text-sm font-bold text-navy-800 hover:underline">Full squad <ArrowRight className="size-4" /></a>}>
            {isCurrent ? "Champions squad" : `${config.season} champions squad`} · {championTeam.name}
          </SectionTitle>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {championSquad.slice(0, 5).map((p) => (
              <div key={p.id} className="w-40 shrink-0 snap-start sm:w-auto"><PlayerCard player={p} team={championTeam} /></div>
            ))}
          </div>
        </section>
      )}

      {/* Players */}
      {players.length > 0 && (
        <section>
          <SectionTitle kn="ಆಟಗಾರರು" action={<a href={href("players", seasonQ)} className="inline-flex items-center gap-1 text-sm font-bold text-navy-800 hover:underline">All {players.length} players <ArrowRight className="size-4" /></a>}>
            {regOpen ? "Registered players" : "The players"}
          </SectionTitle>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {featured.map((p) => {
              const t = teams.find((x) => x.roster.some((e) => playerForSlot(e, [p])));
              return <div key={p.id} className="w-36 shrink-0 snap-start sm:w-auto"><PlayerCard player={p} team={t} /></div>;
            })}
          </div>
        </section>
      )}

      {/* Matches */}
      {spotlight.length > 0 && (
        <section>
          <SectionTitle kn={live.length ? "ನೇರ ಪ್ರಸಾರ" : "ಪಂದ್ಯಗಳು"} action={<a href={href("matches", seasonQ)} className="inline-flex items-center gap-1 text-sm font-bold text-navy-800 hover:underline">All matches <ArrowRight className="size-4" /></a>}>
            {live.length ? "Live now" : upcoming.length ? "Fixtures & results" : "Latest results"}
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            {spotlight.map((m) => <MatchCard key={m.matchNumber} match={m} teams={teams} owners={owners} />)}
          </div>
        </section>
      )}

      {/* Teams */}
      {teams.length > 0 && (
        <section>
          <SectionTitle kn="ಫ್ರಾಂಚೈಸ್ ತಂಡಗಳು" action={<a href={href("teams", seasonQ)} className="inline-flex items-center gap-1 text-sm font-bold text-navy-800 hover:underline">All teams <ArrowRight className="size-4" /></a>}>
            The teams
          </SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {teams.map((t) => {
              const owner = ownerForTeam(owners, t.name);
              const { bg, fg } = teamColors(t, t.name);
              const filled = t.roster.filter((e) => playerForSlot(e, players)).length;
              return (
                <a key={t.name} href={href(`teams/${encodeURIComponent(t.name)}`, seasonQ)}
                  className="group shadow-card relative flex flex-col items-center overflow-hidden rounded-xl px-3 pt-5 pb-4 text-center transition-transform hover:-translate-y-0.5"
                  style={{ background: `linear-gradient(160deg, ${bg} 0%, ${bg} 55%, rgba(0,0,0,0.85) 160%)`, color: fg }}>
                  <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0_2px,transparent_2px_12px)]" aria-hidden />
                  <span className="relative rounded-xl bg-white/95 p-1.5 shadow-md"><TeamLogo name={t.name} team={t} owner={owner} size={56} /></span>
                  <span className="font-display relative mt-3 line-clamp-2 text-sm font-extrabold uppercase leading-tight tracking-wide sm:text-base">{t.name}</span>
                  <span className="relative mt-1 text-xs opacity-80">{owner ? owner.name : `${filled} players`}</span>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Prizes + coverage */}
      {(s.prizes.length > 0 || s.streams.some((x) => x.url) || s.scoring_url) && (
        <section className="bleed bg-stadium text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_1fr]">
            {s.prizes.length > 0 && (
              <div>
                <SectionTitle light kn="ಬಹುಮಾನಗಳು">Prize money</SectionTitle>
                {s.prize_pool && <p className="-mt-2 mb-5 text-sm text-navy-100">Total prize pool <span className="font-display text-lg font-extrabold text-gold-400">{s.prize_pool}</span></p>}
                <div className="grid gap-3 sm:grid-cols-3">
                  {s.prizes.map((p, i) => (
                    <div key={p.label} className={cx("rounded-xl border p-4", i === 0 ? "border-gold-500 bg-gold-500/10" : "border-white/15 bg-white/[0.04]")}>
                      {i === 0 ? <Trophy className="size-6 text-gold-400" aria-hidden /> : <Medal className="size-6 text-gold-400/80" aria-hidden />}
                      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-navy-100">{p.label}</p>
                      <p className="font-display mt-1 text-lg font-extrabold text-white">{p.amount}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(s.streams.some((x) => x.url) || s.scoring_url) && (
              <div>
                <SectionTitle light kn="ನೇರ ಪ್ರಸಾರ">Watch & follow</SectionTitle>
                <div className="space-y-2">
                  {s.streams.filter((x) => x.url).map((x) => (
                    <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm hover:border-gold-500/60 hover:bg-white/[0.08]">
                      <span className="inline-flex items-center gap-3 font-semibold"><span className="rounded-md bg-red-600 p-1.5"><PlayCircle className="size-4 text-white" aria-hidden /></span>{x.label}</span>
                      <span className="text-xs text-navy-100/80">{s.stream_partner || "YouTube"}</span>
                    </a>
                  ))}
                  {s.scoring_url && (
                    <a href={s.scoring_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm hover:border-gold-500/60 hover:bg-white/[0.08]">
                      <span className="inline-flex items-center gap-3 font-semibold"><span className="rounded-md bg-gold-500 p-1.5"><BarChart3 className="size-4 text-navy-950" aria-hidden /></span>Ball-by-ball scorecards</span>
                      <span className="text-xs text-navy-100/80">{s.scoring_partner}</span>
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
