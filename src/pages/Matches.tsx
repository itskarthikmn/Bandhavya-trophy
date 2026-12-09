import { useMemo, useState } from "react";
import { CalendarX2 } from "lucide-react";
import { MatchCard } from "../components/MatchCard";
import { EmptyState, PageHeader, cx } from "../components/ui";
import { useSiteData } from "../lib/data";
import { dayLabel } from "../lib/format";

export function MatchesPage() {
  const { matches, teams, owners, config } = useSiteData();
  const days = useMemo(() => [...new Set(matches.map((m) => m.day))].sort(), [matches]);
  const liveDay = matches.find((m) => m.status === "Live")?.day;
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked && days.includes(picked) ? picked : liveDay || days[0];
  const shown = matches.filter((m) => m.day === day);

  // Group by stage, keeping fixture order.
  const groups: { stage: string; kn: string; items: typeof shown }[] = [];
  for (const m of shown) {
    const last = groups[groups.length - 1];
    if (last && last.stage === m.stageNameEn) last.items.push(m);
    else groups.push({ stage: m.stageNameEn, kn: m.stageNameKn, items: [m] });
  }

  const done = matches.filter((m) => m.status === "Completed").length;

  return (
    <div>
      <PageHeader
        title="Matches"
        kn="ಪಂದ್ಯಗಳು ಮತ್ತು ಫಲಿತಾಂಶಗಳು"
        description={matches.length ? `${matches.length} fixtures · ${done} completed. Scores update automatically during the tournament.` : undefined}
      />

      {matches.length === 0 ? (
        <EmptyState icon={<CalendarX2 className="size-5" />} title="Fixtures not announced yet">
          The match schedule for {config?.season} will appear here once it is published.
        </EmptyState>
      ) : (
        <>
          {days.length > 1 && (
            <div role="tablist" aria-label="Tournament day" className="mb-6 inline-flex rounded-lg border border-line bg-white p-1">
              {days.map((d) => (
                <button
                  key={d}
                  role="tab"
                  aria-selected={d === day}
                  onClick={() => setPicked(d)}
                  className={cx("rounded-md px-4 py-1.5 text-sm font-semibold transition-colors", d === day ? "bg-navy-900 text-white" : "text-muted hover:text-ink")}
                >
                  {dayLabel(d)}
                  <span className="ml-1.5 text-xs font-normal opacity-75">{matches.find((m) => m.day === d)?.date}</span>
                </button>
              ))}
            </div>
          )}

          <div className="space-y-8">
            {groups.map((g, i) => (
              <section key={`${g.stage}-${i}`}>
                <h2 className="mb-3 flex items-baseline gap-2 text-base font-semibold text-navy-900">
                  {g.stage}
                  {g.kn && <span className="font-kn text-sm font-medium text-gold-700">{g.kn}</span>}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {g.items.map((m) => <MatchCard key={m.matchNumber} match={m} teams={teams} owners={owners} />)}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
