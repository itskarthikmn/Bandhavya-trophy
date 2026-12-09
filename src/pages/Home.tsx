import { ArrowRight, BarChart3, Info, Medal, PlayCircle, Trophy } from "lucide-react";
import { MatchCard } from "../components/MatchCard";
import { TeamLogo } from "../components/Media";
import { Alert, Card, LinkButton, SectionTitle, Stat } from "../components/ui";
import { useSiteData } from "../lib/data";
import { formatDateRange, rupees } from "../lib/format";
import { href } from "../lib/router";
import { findTeam, ownerForTeam } from "../lib/teams";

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
    { place: "Champions", team: s.winners.champion, prize: s.prizes[0]?.amount, icon: <Trophy className="size-5" /> },
    { place: "Runners-up", team: s.winners.runner_up, prize: s.prizes[1]?.amount, icon: <Medal className="size-5" /> },
    { place: "Third place", team: s.winners.third, prize: s.prizes[2]?.amount, icon: <Medal className="size-5" /> },
  ].filter((p) => p.team);

  return (
    <div className="space-y-10">
      {/* Intro */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-line bg-navy-50/60 px-6 py-5">
            <p className="text-sm font-semibold text-gold-700">{s.edition_en || `Season ${config.season}`}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              {s.name_en} {config.season}
            </h1>
            <p className="font-kn mt-1 text-sm text-muted">
              {s.organiser_kn} ಅರ್ಪಿಸುವ {s.name_kn} {config.season}
            </p>
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 px-6 py-5 text-sm sm:grid-cols-2">
            <div><dt className="text-subtle">Dates</dt><dd className="font-semibold text-ink">{formatDateRange(s)}</dd></div>
            <div><dt className="text-subtle">Venue</dt><dd className="font-semibold text-ink">{s.venue || "To be announced"}</dd></div>
            <div><dt className="text-subtle">Format</dt><dd className="font-semibold text-ink">{s.format}</dd></div>
            <div><dt className="text-subtle">Organised by</dt><dd className="font-semibold text-ink">{s.organiser_en}</dd></div>
          </dl>
          {regOpen && (
            <div className="flex flex-col gap-3 border-t border-line bg-gold-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-navy-900">Player registration is open</p>
                <p className="text-sm text-muted">Entry fee {rupees(config.payment.fee)} · {slotsLeft} of {s.max_players} places left</p>
              </div>
              <LinkButton href={href("register")} variant="primary">Register now <ArrowRight className="size-4" /></LinkButton>
            </div>
          )}
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Stat label="Players" kn="ಆಟಗಾರರು" value={`${players.length}${isCurrent ? ` / ${s.max_players}` : ""}`} />
          <Stat label="Teams" kn="ತಂಡಗಳು" value={teams.length || s.team_count} />
          <Stat label="Prize pool" kn="ಬಹುಮಾನ ಮೊತ್ತ" value={s.prize_pool || "—"} />
          <Stat label="Matches" kn="ಪಂದ್ಯಗಳು" value={matches.length || "TBA"} />
        </div>
      </section>

      {/* Results */}
      {podium.length > 0 && (
        <section>
          <SectionTitle>Tournament results</SectionTitle>
          <div className="grid gap-4 md:grid-cols-3">
            {podium.map((p, i) => (
              <Card key={p.place} className={i === 0 ? "border-gold-500 bg-gradient-to-b from-gold-50 to-white p-5 md:row-span-1" : "p-5"}>
                <div className="flex items-center gap-2 text-sm font-semibold text-gold-700">{p.icon} {p.place}</div>
                <div className="mt-3 flex items-center gap-3">
                  <TeamLogo name={p.team} team={findTeam(teams, p.team)} owner={ownerForTeam(owners, p.team)} size={52} />
                  <p className="text-lg font-bold text-navy-900">{p.team}</p>
                </div>
                {p.prize && <p className="mt-3 text-sm text-muted">{p.prize}</p>}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Matches */}
      {spotlight.length > 0 && (
        <section>
          <SectionTitle action={<a href={href("matches", seasonQ)} className="text-sm font-semibold text-navy-800 hover:underline">All matches</a>}>
            {live.length ? "Live now" : "Matches"}
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            {spotlight.map((m) => <MatchCard key={m.matchNumber} match={m} teams={teams} owners={owners} />)}
          </div>
        </section>
      )}

      {/* Prizes + coverage */}
      <section className="grid gap-4 md:grid-cols-2">
        {s.prizes.length > 0 && (
          <Card className="p-5">
            <SectionTitle>Prizes</SectionTitle>
            <ul className="divide-y divide-line text-sm">
              {s.prizes.map((p) => (
                <li key={p.label} className="flex items-center justify-between py-2.5">
                  <span className="text-muted">{p.label}</span>
                  <span className="font-semibold text-ink">{p.amount}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
        {(s.streams.some((x) => x.url) || s.scoring_url) && (
          <Card className="p-5">
            <SectionTitle>Watch and follow</SectionTitle>
            <div className="space-y-2">
              {s.streams.filter((x) => x.url).map((x) => (
                <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg border border-line px-4 py-3 text-sm hover:bg-navy-50">
                  <span className="inline-flex items-center gap-2 font-medium"><PlayCircle className="size-4 text-danger" aria-hidden />{x.label}</span>
                  <span className="text-xs text-subtle">{s.stream_partner} · YouTube</span>
                </a>
              ))}
              {s.scoring_url && (
                <a href={s.scoring_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg border border-line px-4 py-3 text-sm hover:bg-navy-50">
                  <span className="inline-flex items-center gap-2 font-medium"><BarChart3 className="size-4 text-navy-700" aria-hidden />Ball-by-ball scorecards</span>
                  <span className="text-xs text-subtle">{s.scoring_partner}</span>
                </a>
              )}
            </div>
          </Card>
        )}
      </section>

      {s.notice && (
        <Alert tone="info" title="Important">
          <span className="inline-flex gap-2"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />{s.notice}</span>
        </Alert>
      )}
    </div>
  );
}
