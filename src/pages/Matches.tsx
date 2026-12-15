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
            <div role="tablist" aria-label="Tournament day" className="shadow-print-sm mb-8 inline-flex rounded-xl border-2 border-ink bg-[#fffdf8] p-1">
              {days.map((d) => (
                <button
                  key={d}
                  role="tab"
                  aria-selected={d === day}
                  onClick={() => setPicked(d)}
                  className={cx("rounded-lg px-4 py-1.5 text-sm font-extrabold uppercase tracking-wide transition-colors", d === day ? "bg-ink text-sun-400" : "text-ink hover:bg-sun-200")}
                >
                  {dayLabel(d)}
                  <span className="ml-1.5 text-xs font-normal opacity-75">{matches.find((m) => m.day === d)?.date}</span>
                </button>
              ))}
            </div>
          )}

          <div className="space-y-10">
            {groups.map((g, i) => (
              <section key={`${g.stage}-${i}`}>
                <h2 className="mb-4 flex flex-wrap items-baseline gap-x-3">
                  <span className="font-poster text-2xl uppercase text-ink sm:text-3xl">{g.stage}</span>
                  {g.kn && <span className="font-kn text-sm font-bold text-brand-600">{g.kn}</span>}
                  <span className="seam seam-ink ml-1 hidden h-3.5 flex-1 opacity-20 sm:block" aria-hidden />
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
