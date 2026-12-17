import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell/app-shell";
import { ErrorBox } from "@/components/error-box";
import { NotFound } from "@/components/not-found";
import { Toaster } from "@/components/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Access } from "@/pages/login";
import { CategoriesPage } from "@/pages/categories";
import { VideoEditorPage } from "@/pages/video-editor";
import { VideosPage } from "@/pages/videos";

function Root() {
  return (
    <>
      <TooltipProvider>
        <Access>
          <AppShell />
        </Access>
      </TooltipProvider>
      <Toaster />
    </>
  );
}

const rootRoute = createRootRoute({
  component: Root,
  notFoundComponent: NotFound,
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

export const router = createRouter({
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
