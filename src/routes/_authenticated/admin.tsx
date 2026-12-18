import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { ExternalLink, FileText, KeyRound, LogOut, Mail } from "lucide-react";
import { Brand } from "@/components/brand";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { signOutAdmin } from "@/lib/auth.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
  pendingComponent: () => <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Ouverture de l’espace…</div>,
});

const links = [{ to: "/admin", label: "Actualités", icon: FileText }, { to: "/admin/messages", label: "Messages", icon: Mail }, { to: "/admin/compte", label: "Compte", icon: KeyRound }] as const;

function AdminLayout() {
  const navigate = useNavigate();
  const logout = useServerFn(signOutAdmin);
  const queryClient = useQueryClient();
  async function signOut() { await logout(); queryClient.clear(); await navigate({ to: "/admin/connexion" }); }
  return <div className="min-h-screen bg-background"><aside className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card lg:inset-y-0 lg:left-0 lg:right-auto lg:w-64 lg:border-r lg:border-t-0"><div className="hidden px-6 py-7 lg:block"><Brand /></div><nav className="grid grid-cols-3 lg:mt-10 lg:block lg:space-y-2 lg:px-4" aria-label="Administration">{links.map((item) => <Link key={item.to} to={item.to} activeOptions={{ exact: item.to === "/admin" }} className="flex items-center justify-center gap-3 px-3 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary lg:justify-start [&.active]:bg-gold-soft [&.active]:text-primary"><item.icon className="size-4" /><span>{item.label}</span></Link>)}</nav><div className="absolute inset-x-4 bottom-24 hidden space-y-2 lg:block"><Link to="/" className="flex items-center gap-3 px-3 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary"><ExternalLink className="size-4" />Voir le site</Link><button onClick={signOut} className="flex w-full items-center gap-3 px-3 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary"><LogOut className="size-4" />Se déconnecter</button></div></aside><div className="pb-20 lg:pb-0 lg:pl-64"><div className="flex h-20 items-center justify-between border-b border-border px-5 lg:hidden"><Brand compact /><div className="flex gap-3"><Link to="/" aria-label="Voir le site"><ExternalLink className="size-5" /></Link><button onClick={signOut} aria-label="Se déconnecter"><LogOut className="size-5" /></button></div></div><Outlet /></div></div>;
}
