import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  RouterProvider,
  Outlet,
  Link,
  useLocation,
} from "@tanstack/react-router";
import {
  FilmStrip,
  SquaresFour,
  DotsThreeVertical,
  Sun,
  Moon,
  SignOut,
  ArrowLeft,
} from "@phosphor-icons/react";
import { contentService, signOutHref } from "./service";
import { Access } from "./access";
import { StudioProvider, useStudio, useSnapshot, useCommand } from "./state";
import { PublishButton } from "./publish-button";
import { StudioContentError } from "./studio-content-error";
import { roCount } from "./plural";
import { Dialog, ErrorBox, Loading } from "./ui";
import { VideosPage, CategoriesPage } from "./pages";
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
      <Access>
        <Shell />
      </Access>
    </StudioProvider>
  );
}
function Shell() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const pageTitle = pathname.startsWith("/categories")
    ? "Categorii"
    : "Videouri";
  const snapshot = useSnapshot(),
    { theme, toggleTheme, notify } = useStudio(),
    [publishing, setPublishing] = useState(false);
  const [retryingContent, setRetryingContent] = useState(false);
  async function retryContent() {
    setRetryingContent(true);
    try {
      await snapshot.refetch();
    } finally {
      setRetryingContent(false);
    }
  }
  const publish = useCommand(
    () => contentService.publish(),
    "Publicarea a început.",
  );
  const publicationStatus = snapshot.data?.publication?.status;
  const previousStatus = useRef(publicationStatus);
  useEffect(() => {
    const was = previousStatus.current;
    previousStatus.current = publicationStatus;
    if (was !== "building" || publicationStatus === "building") return;
    notify(
      publicationStatus === "failed"
        ? "Publicarea a eșuat. Încearcă din nou."
        : (snapshot.data?.publication?.message ?? "Site-ul a fost publicat."),
    );
  }, [publicationStatus, snapshot.data?.publication?.message, notify]);
  const selected =
    snapshot.data?.videos.filter((v) => v.includeInSite).length ?? 0;
  return (
    <div className="studio-shell">
      <a className="skip-link" href="#content">
        Sari la conținut
      </a>
      <header className="studio-bar">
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
        </nav>
        <div className="topbar-actions">
          {snapshot.data && !snapshot.error && (
            <PublishButton
              snapshot={snapshot.data}
              label="Publică site-ul"
              onClick={() => {
                publish.reset();
                setPublishing(true);
              }}
            />
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Meniu">
                <DotsThreeVertical size={22} weight="bold" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={toggleTheme}>
                {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
                {theme === "dark" ? "Temă luminoasă" : "Temă întunecată"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <a href={signOutHref()}>
                  <SignOut size={20} />
                  Deconectare
                </a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <div className="workspace">
        <main id="content" tabIndex={-1}>
          {snapshot.error || (retryingContent && !snapshot.data) ? (
            <StudioContentError
              retrying={retryingContent}
              onRetry={() => void retryContent()}
            />
          ) : snapshot.isPending ? (
            <>
              <h1 className="studio-loading-title">{pageTitle}</h1>
              <Loading />
            </>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
      {publishing && (
        <Dialog
          title="Publici selecția pe site?"
          close={() => {
            if (!publish.isPending) setPublishing(false);
          }}
        >
          <p>
            {selected === 0
              ? "Nu ai niciun film în selecție, deci site-ul ar rămâne fără filme."
              : `${roCount(selected, "film", "filme")} ${selected === 1 ? "este inclus" : "sunt incluse"} în selecție.`}{" "}
            Noul conținut devine vizibil după build și deploy, de regulă în 1–3
            minute.
          </p>
          {publish.error && <ErrorBox error={publish.error} />}
          <div className="actions">
            <Button
              variant="outline"
              disabled={publish.isPending}
              onClick={() => setPublishing(false)}
            >
              Renunță
            </Button>
            <Button
              disabled={publish.isPending}
              onClick={() =>
                publish.mutate(undefined, {
                  onSuccess: () => setPublishing(false),
                })
              }
            >
              {publish.isPending
                ? "Se pornește…"
                : selected === 0
                  ? "Publică fără filme"
                  : "Publică acum"}
            </Button>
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
      <Button asChild variant="outline">
        <Link to="/videos">
          <ArrowLeft size={18} />
          Înapoi la bibliotecă
        </Link>
      </Button>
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
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  validateSearch: (search): { returnTo?: string } => ({
    returnTo: typeof search.returnTo === "string" ? search.returnTo : undefined,
  }),
  component: () => null,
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
const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    loginRoute,
    videosRoute,
    newVideoRoute,
    editVideoRoute,
    categoriesRoute,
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
