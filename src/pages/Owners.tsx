import { Handshake } from "lucide-react";
import { Avatar, TeamLogo } from "../components/Media";
import { Card, EmptyState, PageHeader } from "../components/ui";
import { useSiteData } from "../lib/data";
import { findTeam } from "../lib/teams";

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
            <Card key={o.id} className="flex flex-col items-center p-6 text-center">
              <div className="relative">
                <Avatar src={o.photo_url} name={o.name} size={96} />
                <span className="absolute -bottom-1 -right-1 rounded-lg bg-white p-0.5 shadow-sm">
                  <TeamLogo name={o.team_name} team={findTeam(teams, o.team_name)} owner={o} size={32} />
                </span>
              </div>
              <p className="mt-4 font-semibold text-ink">{o.name}</p>
              <p className="text-sm font-medium text-navy-700">{o.team_name}</p>
              {o.bio && <p className="mt-3 text-sm italic text-muted">“{o.bio}”</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
