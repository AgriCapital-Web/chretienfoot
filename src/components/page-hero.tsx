import { cn } from "@/lib/utils";
import { SiteImage } from "./site-image";

export function PageHero({ eyebrow, title, accent, description, image, className }: { eyebrow: string; title: string; accent?: string; description: string; image: string; className?: string }) {
  return (
    <section className={cn("cinematic-grain relative isolate flex min-h-[68vh] items-end overflow-hidden pb-16 pt-36", className)}>
      <SiteImage src={image} alt="" width={1536} height={864} fetchPriority="high" loading="eager" className="absolute inset-0 -z-20 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/75 to-background/15" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-transparent to-background/50" />
      <div className="section-shell">
        <p className="eyebrow hero-line">{eyebrow}</p>
        <h1 className="display-title hero-line-delay mt-6 max-w-5xl text-[clamp(4rem,10vw,8.5rem)]">{title}{accent && <span className="block text-primary">{accent}</span>}</h1>
        <p className="hero-line-delay-2 mt-7 max-w-xl text-sm leading-7 text-muted-foreground md:text-base">{description}</p>
      </div>
    </section>
  );
}
