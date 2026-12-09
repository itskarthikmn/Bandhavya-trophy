import { Clock, Trophy } from "lucide-react";
import type { Match, Owner, Team } from "../../shared/types";
import { dayLabel } from "../lib/format";
import { findTeam, ownerForTeam } from "../lib/teams";
import { TeamLogo } from "./Media";
import { Badge, Card, cx } from "./ui";

const sameTeam = (a?: string | null, b?: string | null) => Boolean(a && b && a.trim().toLowerCase() === b.trim().toLowerCase());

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
    <div className={cx("flex items-center justify-between gap-3 rounded-lg px-3 py-2.5", won ? "bg-success-bg" : "bg-navy-50/60")}>
      <div className="flex min-w-0 items-center gap-3">
        <TeamLogo name={name} team={findTeam(teams, name)} owner={ownerForTeam(owners, name)} size={34} />
        <span className={cx("truncate text-sm", won ? "font-bold text-ink" : lost ? "text-muted" : "font-medium text-ink")}>{name}</span>
        {won && <Trophy className="size-4 shrink-0 text-gold-600" aria-label="Winner" />}
      </div>
      <div className="shrink-0 text-right tabular-nums">
        <span className={cx("text-base font-bold", won ? "text-success" : "text-ink")}>{score || "—"}</span>
        {overs && <span className="ml-1.5 text-xs text-subtle">{overs.replace(/[()]/g, "")} ov</span>}
      </div>
    </div>
  );
}

export function MatchCard({ match, teams, owners }: { match: Match; teams: Team[]; owners: Owner[] }) {
  const w1 = sameTeam(match.winner, match.team1);
  const w2 = sameTeam(match.winner, match.team2);
  return (
    <Card className={cx("p-4", match.highlight && "border-gold-500 ring-1 ring-gold-400/40", match.status === "Live" && "border-danger/40")}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-navy-900">Match {match.matchNumber}</span>
          <span className="text-subtle">·</span>
          <span className="font-medium text-muted">{match.stageNameEn}</span>
          {match.stageNameKn && <span className="font-kn hidden text-gold-700 sm:inline">{match.stageNameKn}</span>}
        </div>
        {statusBadge(match)}
      </div>
      <div className="space-y-1.5">
        <Side name={match.team1} score={match.team1Score} overs={match.team1Overs} won={w1} lost={w2} teams={teams} owners={owners} />
        <Side name={match.team2} score={match.team2Score} overs={match.team2Overs} won={w2} lost={w1} teams={teams} owners={owners} />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{dayLabel(match.day)} · {match.date} · {match.timeSlot}</span>
        {match.resultSummary && <span className="font-semibold text-success">{match.resultSummary}</span>}
      </div>
      {match.notes && <p className="mt-2 text-xs text-subtle">{match.notes}</p>}
    </Card>
  );
}
