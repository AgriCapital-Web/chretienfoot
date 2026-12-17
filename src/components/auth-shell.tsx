import type { ReactNode } from "react";
import { Brand } from "./brand";
import { images } from "@/lib/content";

export function AuthShell({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return <main className="grid min-h-screen bg-background lg:grid-cols-[1fr_0.85fr]"><section className="flex items-center justify-center px-6 py-12"><div className="w-full max-w-md"><Brand /><div className="mt-16"><p className="eyebrow">{eyebrow}</p><h1 className="display-title mt-5 text-6xl">{title}</h1><p className="mt-5 text-sm leading-7 text-muted-foreground">{description}</p><div className="mt-9">{children}</div></div></div></section><aside className="cinematic-grain relative isolate hidden overflow-hidden lg:block"><img src={images.fraternity} alt="" width={1536} height={864} className="absolute inset-0 -z-20 size-full object-cover" /><div className="absolute inset-0 -z-10 bg-background/70" /><div className="flex h-full items-end p-14"><blockquote className="font-display text-5xl font-bold uppercase leading-none">« Le football rassemble,<br /><span className="text-primary">Jésus transforme les vies.</span> »</blockquote></div></aside></main>;
}
