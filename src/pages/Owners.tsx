import { Handshake } from "lucide-react";
import { Avatar, TeamLogo } from "../components/Media";
import { Card, EmptyState, PageHeader } from "../components/ui";
import { useSiteData } from "../lib/data";
import { findTeam, teamColors } from "../lib/teams";

export function OwnersPage() {
  const { owners, teams } = useSiteData();
  return (
    <div>
      <PageHeader title="Franchise owners" kn="ಫ್ರಾಂಚೈಸ್ ಮಾಲೀಕರು" description="The owners backing each team this season." />
      {owners.length === 0 ? (
        <EmptyState icon={<Handshake className="size-5" />} title="Owners not announced yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {owners.map((o) => (
            <Card key={o.id} className="shadow-print-sm overflow-hidden !border-2 !border-ink text-center">
              <div className="h-20 border-b-2 border-ink" style={{ background: teamColors(findTeam(teams, o.team_name), o.team_name).bg }} aria-hidden />
              <div className="-mt-12 flex flex-col items-center px-6 pb-6">
                <div className="relative">
                  <Avatar src={o.photo_url} name={o.name} size={96} className="border-4 border-[#fffdf8] ring-2 ring-ink" />
                  <span className="absolute -bottom-1 -right-2 rounded-lg border-2 border-ink bg-white p-0.5">
                    <TeamLogo name={o.team_name} team={findTeam(teams, o.team_name)} owner={o} size={34} />
                  </span>
                </div>
                <p className="font-poster mt-4 text-2xl uppercase text-ink">{o.name}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Owner · {o.team_name}</p>
                {o.bio && <p className="mt-3 text-sm italic text-muted">“{o.bio}”</p>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
