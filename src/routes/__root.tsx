import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import officialLogo from "@/assets/Logo Chrétien Foot.png";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useRouterState } from "@tanstack/react-router";
import { seoHead } from "@/lib/seo";

function NotFoundComponent() {
  return (
    <main className="admin-grid flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-xl text-center">
        <p className="eyebrow">Hors jeu</p>
        <h1 className="display-title mt-6 text-8xl text-primary">404</h1>
        <h2 className="mt-5 font-display text-4xl font-bold uppercase">Cette page est sortie du terrain.</h2>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">Le contenu demandé n’existe pas ou a changé d’adresse.</p>
        <Link to="/" className="mt-8 inline-flex items-center justify-center bg-primary px-6 py-3 text-xs font-extrabold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90">Revenir à l’accueil</Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <h1 className="font-display text-4xl font-bold uppercase">Le jeu est momentanément interrompu.</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">Une erreur est survenue. Vous pouvez relancer la page ou revenir à l’accueil.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={() => { router.invalidate(); reset(); }} className="bg-primary px-5 py-3 text-xs font-bold uppercase tracking-wider text-primary-foreground">Réessayer</button>
          <Link to="/" className="border border-input px-5 py-3 text-xs font-bold uppercase tracking-wider">Accueil</Link>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#ffffff" },
      ...seoHead({ title: "CHRÉTIEN FOOT | Football, foi et jeunesse en Côte d’Ivoire", description: "CHRÉTIEN FOOT mobilise la jeunesse autour du football et de l’Évangile. Découvrez nos activités, actualités, événements et engagements à Yamoussoukro.", path: "/", image: "/images/og-yakro-tour-2027.svg" }).meta,
    ],
    links: [
      ...seoHead({ title: "CHRÉTIEN FOOT", description: "Football, foi et jeunesse", path: "/" }).links,
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800;900&family=Manrope:wght@400;500;600;700;800&display=swap" },
      { rel: "icon", href: officialLogo, type: "image/png" },
      { rel: "apple-touch-icon", href: officialLogo },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return <html lang="fr"><head><HeadContent /></head><body>{children}<Toaster /><Scripts /></body></html>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const privatePage = pathname.startsWith("/admin") || pathname === "/reset-password";
  return <QueryClientProvider client={queryClient}>{privatePage ? <Outlet /> : <><SiteHeader /><Outlet /><SiteFooter /></>}</QueryClientProvider>;
}
