import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  RouterProvider,
  Outlet,
  Link,
} from "@tanstack/react-router";
import {
  FilmStrip,
  SquaresFour,
  GearSix,
  ArrowUpRight,
  Sun,
  Moon,
  SignOut,
  ArrowLeft,
} from "@phosphor-icons/react";
import { hasAdminRole } from "@vv/contracts";
import {
  contentService,
  getPrincipal,
  isDemo,
  signIn,
  signOut,
} from "./service";
import { StudioProvider, useStudio, useSnapshot, useCommand } from "./state";
import { Dialog, ErrorBox, Loading } from "./ui";
import {
  VideosPage,
  CategoriesPage,
  SettingsPage,
  PublishingPage,
} from "./pages";
import { VideoEditorPage } from "./video-editor";
import "./styles.css";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: 15_000, refetchOnWindowFocus: false },
  },
});
function Root() {
  return (
    <StudioProvider>
      <Access />
    </StudioProvider>
  );
}
function Access() {
  const auth = useQuery({ queryKey: ["principal"], queryFn: getPrincipal }),
    client = useQueryClient();
  const { theme, toggleTheme } = useStudio();
  if (auth.isPending)
    return (
      <main className="access">
        <Loading />
      </main>
    );
  if (auth.error)
    return (
      <main className="access">
        <ErrorBox error={auth.error} retry={() => void auth.refetch()} />
      </main>
    );
  if (!auth.data || !hasAdminRole(auth.data))
    return (
      <main className="access">
        <div className="login-top">
          <span className="wordmark">
            Vlad Vira<span>STUDIO / ADMIN</span>
          </span>
          <button
            className="icon-button"
            onClick={toggleTheme}
            aria-label="Schimbă tema"
          >
            {theme === "dark" ? <Sun size={22} /> : <Moon size={22} />}
          </button>
        </div>
        <div className="login-copy">
          <p className="eyebrow">Spațiul din spatele filmelor</p>
          <h1>
            O nouă
            <br />
            perspectivă.
          </h1>
          <p className="muted">Portofoliul tău, într-un singur loc.</p>
          {auth.data ? (
            <>
              <ErrorBox
                error={
                  new Error(
                    "Contul tău nu are rolul admin. Solicită acces administratorului Azure Static Web Apps.",
                  )
                }
              />
              <button
                className="button secondary"
                onClick={() => {
                  signOut();
                  client.clear();
                }}
              >
                Schimbă contul
              </button>
            </>
          ) : (
            <button
              className="button primary"
              onClick={() => {
                signIn();
                if (isDemo)
                  void client.invalidateQueries({ queryKey: ["principal"] });
              }}
            >
              {isDemo ? "Deschide demo-ul local" : "Continuă cu Microsoft"}
              <ArrowUpRight size={20} />
            </button>
          )}
          {isDemo && (
            <p className="caption">
              Demo de dezvoltare, fără autentificare reală.
              <br />
              Conținutul se păstrează doar în acest browser.
            </p>
          )}
        </div>
        <p className="login-bottom">
          Vlad Vira © {new Date().getFullYear()}{" "}
          <span>Un spațiu pentru ceea ce creezi.</span>
        </p>
      </main>
    );
  return <Shell />;
}
function Shell() {
  const snapshot = useSnapshot(),
    client = useQueryClient(),
    { theme, toggleTheme } = useStudio(),
    [publishing, setPublishing] = useState(false);
  const publish = useCommand(
    () => contentService.publish(),
    isDemo
      ? "Simularea publicării a început. Nu se face deploy."
      : "Publicarea a început. Poți urmări starea în pagina Publicare.",
  );
  const busy = snapshot.data?.publication?.status === "building";
  return (
    <div className="studio-shell">
      <a className="skip-link" href="#content">
        Sari la conținut
      </a>
      <aside className="sidebar">
        <Link to="/videos" className="wordmark">
          Vlad Vira<span>STUDIO / ADMIN</span>
        </Link>
        <nav aria-label="Navigație principală">
          <Link to="/videos" activeOptions={{ exact: false }}>
            <FilmStrip size={21} weight="light" />
            Videouri
          </Link>
          <Link to="/categories">
            <SquaresFour size={21} weight="light" />
            Categorii
          </Link>
          <Link to="/publishing">
            <ArrowUpRight size={21} weight="light" />
            Publicare
          </Link>
          <Link to="/settings">
            <GearSix size={21} weight="light" />
            Setări
          </Link>
        </nav>
        <div className="sidebar-foot">
          <span className="caption">
            Vlad Vira © {new Date().getFullYear()}
          </span>
          <span className="caption">Povești privite atent.</span>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <span className="workspace-label">
            Spațiul de lucru <span className="muted">/ Portofoliu</span>
          </span>
          <div className="topbar-actions">
            <button
              className="icon-button"
              aria-label={
                theme === "light"
                  ? "Activează tema întunecată"
                  : "Activează tema luminoasă"
              }
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={21} /> : <Moon size={21} />}
            </button>
            <button
              className="icon-button"
              aria-label="Deconectare"
              onClick={() => {
                signOut();
                client.clear();
              }}
            >
              <SignOut size={21} />
            </button>
            <button
              className="button primary"
              disabled={!snapshot.data || busy}
              onClick={() => {
                publish.reset();
                setPublishing(true);
              }}
            >
              {busy
                ? "În curs…"
                : isDemo
                  ? "Simulează publicarea"
                  : "Publică site-ul"}
              <ArrowUpRight size={18} />
            </button>
          </div>
        </header>
        {isDemo && (
          <div className="demo-banner">
            <span className="demo-dot" />
            Demo local. Datele rămân în browser; publicarea este simulată.
          </div>
        )}
        <main id="content" tabIndex={-1}>
          {snapshot.isPending ? (
            <Loading />
          ) : snapshot.error ? (
            <ErrorBox
              error={snapshot.error}
              retry={() => void snapshot.refetch()}
            />
          ) : (
            <Outlet />
          )}
        </main>
        <footer className="workspace-footer">
          <span>Creat cu atenție. Administrat simplu.</span>
          <span>RO / EN · 16:9 / 9:16</span>
        </footer>
      </div>
      {publishing && (
        <Dialog
          title={isDemo ? "Simulezi publicarea?" : "Publici selecția pe site?"}
          close={() => {
            if (!publish.isPending) setPublishing(false);
          }}
        >
          <p>
            {snapshot.data?.videos.filter((v) => v.includeInSite).length} filme
            sunt incluse în selecție.{" "}
            {isDemo
              ? "Această acțiune verifică fluxul local și nu publică un site."
              : "Noul conținut devine vizibil după build și deploy, de regulă în 1–3 minute."}
          </p>
          {publish.error && <ErrorBox error={publish.error} />}
          <div className="actions">
            <button
              className="button secondary"
              disabled={publish.isPending}
              onClick={() => setPublishing(false)}
            >
              Renunță
            </button>
            <button
              className="button primary"
              disabled={publish.isPending}
              onClick={() =>
                publish.mutate(undefined, {
                  onSuccess: () => setPublishing(false),
                })
              }
            >
              {publish.isPending
                ? "Se pornește…"
                : isDemo
                  ? "Pornește simularea"
                  : "Publică acum"}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
const rootRoute = createRootRoute({
  component: Root,
  notFoundComponent: () => (
    <div className="empty">
      <h1>Pagina nu există.</h1>
      <Link to="/videos" className="button secondary">
        <ArrowLeft size={18} />
        Înapoi la bibliotecă
      </Link>
    </div>
  ),
  errorComponent: ({ error, reset }) => (
    <ErrorBox error={error} retry={reset} />
  ),
});
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/videos" });
  },
});
const videosRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/videos",
  component: VideosPage,
});
const newVideoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/videos/new",
  component: VideoEditorPage,
});
const editVideoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/videos/$videoId",
  component: VideoEditorPage,
});
const categoriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/categories",
  component: CategoriesPage,
});
const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: SettingsPage,
});
const publishingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/publishing",
  component: PublishingPage,
});
const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    videosRoute,
    newVideoRoute,
    editVideoRoute,
    categoriesRoute,
    settingsRoute,
    publishingRoute,
  ]),
  defaultPreload: "intent",
});
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
