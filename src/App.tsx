import { lazy, Suspense, useEffect } from "react";
import { Alert, Button, Spinner } from "./components/ui";
import { Layout } from "./components/Layout";
import { DataProvider, useSiteData } from "./lib/data";
import { useRoute } from "./lib/router";
import { HomePage } from "./pages/Home";
import { MatchesPage } from "./pages/Matches";
import { TeamsPage } from "./pages/Teams";
import { TeamDetailPage } from "./pages/TeamDetail";
import { PlayersPage } from "./pages/Players";
import { OwnersPage } from "./pages/Owners";
import { RegisterPage } from "./pages/Register";
import { StatusPage } from "./pages/Status";

// The admin panel is only downloaded by organisers who open it.
const AdminApp = lazy(() => import("./pages/admin/AdminApp"));

function Pages({ path, season }: { path: string[]; season?: number }) {
  const { config, loading, error, refresh } = useSiteData();
  const [page, sub] = path;

  useEffect(() => {
    if (!config) return;
    const name = `${config.settings.name_en} ${config.season}`;
    const titles: Record<string, string> = {
      matches: "Matches", teams: "Teams", players: "Players", owners: "Owners", register: "Register", status: "Registration status",
    };
    document.title = page && titles[page] ? `${titles[page]} · ${name}` : name;
  }, [config, page]);

  let body;
  if (!config && loading) body = <Spinner />;
  else if (!config) {
    body = (
      <div className="mx-auto max-w-lg space-y-3">
        <Alert title="The site couldn't load">{error}</Alert>
        <Button variant="secondary" onClick={() => refresh()}>Try again</Button>
      </div>
    );
  } else {
    switch (page) {
      case "matches": body = <MatchesPage />; break;
      case "teams": body = sub ? <TeamDetailPage name={sub} /> : <TeamsPage />; break;
      case "players": body = <PlayersPage />; break;
      case "owners": body = <OwnersPage />; break;
      case "register": body = <RegisterPage />; break;
      case "status": body = <StatusPage reference={sub} />; break;
      default: body = <HomePage />;
    }
  }

  return (
    <Layout config={config} active={page || ""} viewingSeason={season}>
      {body}
    </Layout>
  );
}

export default function App() {
  const route = useRoute();
  if (route.path[0] === "admin") {
    return (
      <Suspense fallback={<Spinner />}>
        <AdminApp section={route.path[1]} />
      </Suspense>
    );
  }
  return (
    <DataProvider season={route.season}>
      <Pages path={route.path} season={route.season} />
    </DataProvider>
  );
}
