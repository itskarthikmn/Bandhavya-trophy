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
import { POLICY_TITLES, PolicyPage, type PolicyKind } from "./pages/Policies";

// The admin panel is only downloaded by organisers who open it.
const AdminApp = lazy(() => import("./pages/admin/AdminApp"));

function Pages({ path, season }: { path: string[]; season?: number }) {
  const { config, loading, error, refresh } = useSiteData();
  const [page, sub] = path;

  useEffect(() => {
    if (!config) return;
    const name = `${config.settings.name_en} ${config.season}`;
    const titles: Record<string, string> = {
      matches: "Matches", teams: "Teams", players: "Players", owners: "Owners", register: "Register", status: "Registration status", ...POLICY_TITLES,
    };
    document.title = page && titles[page] ? `${titles[page]} · ${name}` : name;
  }, [config, page]);

  let body;
  if (!config && loading) body = <Spinner />;
  else if (!config) {
    body = (
      <div className="mx-auto max-w-lg py-10 text-center">
        <div className="ball relative mx-auto size-24" aria-hidden />
        <h1 className="font-poster mt-6 text-4xl uppercase text-ink sm:text-5xl">Rain delay</h1>
        <p className="font-kn mt-1 text-sm font-bold text-brand-600">ಮಳೆಯಿಂದ ಆಟ ಸ್ಥಗಿತ</p>
        <p className="mt-3 text-sm text-muted">We couldn't load the tournament details just now. Please try again in a minute.</p>
        {error && <div className="mt-4 text-left"><Alert tone="warn">{error}</Alert></div>}
        <Button variant="gold" size="lg" className="mt-6" onClick={() => refresh()}>Try again</Button>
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
      case "contact": case "terms": case "refunds": case "privacy": body = <PolicyPage kind={page as PolicyKind} />; break;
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
