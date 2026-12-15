import { Clock, Trophy } from "lucide-react";
import type { Match, Owner, Team } from "../../shared/types";
import { dayLabel } from "../lib/format";
import { findTeam, ownerForTeam, sameTeam } from "../lib/teams";
import { TeamLogo } from "./Media";
import { Badge, Card, cx } from "./ui";



export function statusBadge(m: Match) {
  switch (m.status) {
    case "Live": return <Badge tone="danger"><span className="size-1.5 animate-pulse rounded-full bg-danger" aria-hidden /> Live</Badge>;
    case "Completed": return <Badge tone="success">Result</Badge>;
    case "Abandoned": return <Badge tone="warn">Abandoned</Badge>;
    default: return <Badge tone="neutral">Upcoming</Badge>;
  }
}

function Side({ name, score, overs, won, lost, teams, owners }: { name: string; score?: string | null; overs?: string | null; won: boolean; lost: boolean; teams: Team[]; owners: Owner[] }) {
  return (
    <div className={cx("flex items-center justify-between gap-3 rounded-lg px-3 py-2.5", won ? "bg-success-bg" : "bg-soft")}>
      <div className="flex min-w-0 items-center gap-3">
        <TeamLogo name={name} team={findTeam(teams, name)} owner={ownerForTeam(owners, name)} size={34} />
        <span className={cx("line-clamp-2 text-sm leading-tight sm:text-base", won ? "font-bold text-ink" : lost ? "text-muted" : "font-medium text-ink")}>{name}</span>
        {won && <Trophy className="size-4 shrink-0 text-gold-500" aria-label="Winner" />}
      </div>
      <div className="shrink-0 text-right tabular-nums">
        <span className={cx("font-poster text-2xl", won ? "text-success" : "text-ink")}>{score || "—"}</span>
        {overs && <span className="ml-1.5 text-xs text-subtle">{overs.replace(/[()]/g, "")} ov</span>}
      </div>
    </div>
  );
}

export function MatchCard({ match, teams, owners }: { match: Match; teams: Team[]; owners: Owner[] }) {
  const w1 = sameTeam(match.winner, match.team1);
  const w2 = sameTeam(match.winner, match.team2);
  const big = /final/i.test(match.stage) || /final/i.test(match.stageNameEn);
  return (
    <Card className={cx("shadow-print-sm overflow-hidden !border-2 !border-ink", match.highlight && "ring-4 ring-sun-400", match.status === "Live" && "ring-4 ring-brand-500/50")}>
      <div className={cx("flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink px-4 py-2 text-xs", big ? "bg-sun-400 text-ink" : "bg-ink text-white")}>
        <div className="flex min-w-0 items-center gap-2">
          <span className={cx("font-poster text-base uppercase tracking-wide", big ? "text-brand-600" : "text-sun-400")}>Match {match.matchNumber}</span>
          <span className="opacity-50">|</span>
          <span className="truncate font-semibold uppercase tracking-wide opacity-90">{match.stageNameEn}</span>
          {match.stageNameKn && <span className={cx("font-kn hidden truncate sm:inline", big ? "text-ink" : "text-sun-200")}>{match.stageNameKn}</span>}
        </div>
        {statusBadge(match)}
      </div>
      <div className="space-y-1.5 p-3">
        <Side name={match.team1} score={match.team1Score} overs={match.team1Overs} won={w1} lost={w2} teams={teams} owners={owners} />
        <Side name={match.team2} score={match.team2Score} overs={match.team2Overs} won={w2} lost={w1} teams={teams} owners={owners} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-line px-4 py-2.5 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{dayLabel(match.day)} · {match.date} · {match.timeSlot}</span>
        {match.resultSummary && <span className="font-bold text-success">{match.resultSummary}</span>}
      </div>
      {match.notes && <p className="px-4 pb-3 text-xs text-subtle">{match.notes}</p>}
    </Card>
  );
}
