import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Mail, MailOpen } from "lucide-react";
import { toast } from "sonner";
import { getContactMessages, updateContactStatus } from "@/lib/contact.functions";
import { RouteError, RouteNotFound } from "@/components/route-state";

const messagesQuery = queryOptions({ queryKey: ["contact-messages"], queryFn: () => getContactMessages() });
export const Route = createFileRoute("/_authenticated/admin/messages")({
  loader: ({ context }) => context.queryClient.ensureQueryData(messagesQuery),
  head: () => ({ meta: [{ title: "Messages reçus — Administration CHRÉTIEN FOOT" }, { name: "description", content: "Messages des visiteurs du site CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Messages CHRÉTIEN FOOT" }, { property: "og:description", content: "Administration des messages." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: MessagesPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function MessagesPage() {
  const { data } = useSuspenseQuery(messagesQuery);
  const queryClient = useQueryClient();
  const update = useServerFn(updateContactStatus);
  async function setStatus(id: string, status: "new" | "read" | "archived") {
    try { await update({ data: { id, status } }); await queryClient.invalidateQueries({ queryKey: ["contact-messages"] }); }
    catch { toast.error("Le statut n’a pas pu être modifié"); }
  }
  return <main className="p-5 md:p-10"><header><p className="eyebrow">Boîte de réception</p><h1 className="display-title mt-4 text-6xl">Messages.</h1><p className="mt-3 text-sm text-muted-foreground">Les demandes envoyées depuis le formulaire de contact, les plus récentes d’abord.</p></header>{data.length === 0 ? <div className="mt-12 border border-border bg-card p-10 text-center"><Mail className="mx-auto size-8 text-primary" /><p className="mt-4 text-sm text-muted-foreground">Aucun message pour le moment.</p></div> : <div className="mt-10 space-y-4">{data.map((message) => <article key={message.id} className="border border-border bg-card p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><div className="flex items-center gap-3"><span className={`size-2 rounded-full ${message.status === "new" ? "bg-primary" : "bg-muted-foreground"}`} /><h2 className="font-display text-3xl font-bold uppercase">{message.subject}</h2></div><p className="mt-2 text-xs text-muted-foreground">{message.name}{message.organisation ? ` • ${message.organisation}` : ""} • {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(message.created_at))}</p></div><a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="text-xs font-bold text-primary">{message.email}</a></div><p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{message.message}</p><div className="mt-5 flex flex-wrap gap-2">{message.status === "new" ? <button onClick={() => setStatus(message.id, "read")} className="inline-flex items-center gap-2 border border-input px-4 py-2 text-xs font-bold uppercase tracking-wider"><MailOpen className="size-4" />Marquer comme lu</button> : <button onClick={() => setStatus(message.id, "new")} className="border border-input px-4 py-2 text-xs font-bold uppercase tracking-wider">Marquer non lu</button>}<button onClick={() => setStatus(message.id, message.status === "archived" ? "read" : "archived")} className="border border-input px-4 py-2 text-xs font-bold uppercase tracking-wider">{message.status === "archived" ? "Restaurer" : "Archiver"}</button></div></article>)}</div>}</main>;
}
