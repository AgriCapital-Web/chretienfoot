import { ArrowDown, ArrowUpRight, MapPin, Pause, Play } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import heroVideo from "@/assets/videos/1057880811_1797552233658490.mp4";
import { images } from "@/lib/content";
import { SiteImage } from "./site-image";

export function CinematicHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPlaying(!media.matches);
    updatePreference();
    media.addEventListener("change", updatePreference);
    return () => media.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (playing) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }, [playing]);

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-foreground">
      <SiteImage
        src={images.hero}
        alt=""
        width={1536}
        height={864}
        fetchPriority="high"
        loading="eager"
        className="absolute inset-0 -z-30 size-full object-cover object-center"
      />
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="metadata"
        poster={images.hero}
        onCanPlay={() => setVideoReady(true)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-hidden="true"
        className={`absolute inset-0 -z-30 size-full object-cover object-center transition-opacity duration-700 ${videoReady ? "opacity-100" : "opacity-0"}`}
      >
        <source src={heroVideo} type="video/mp4" />
      </video>

      <div className="absolute inset-0 -z-20 bg-linear-to-r from-background/90 via-background/60 to-background/10" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-background/80 via-transparent to-background/25" />

      <div className="section-shell flex min-h-[100svh] flex-col justify-end pb-10 pt-32 md:pb-14">
        <div className="max-w-5xl">
          <p className="eyebrow hero-line">
            <MapPin className="size-3.5" /> Yamoussoukro • Côte d’Ivoire
          </p>
          <h1 className="display-title mt-6 text-[clamp(4.2rem,10.5vw,9.5rem)]">
            <span className="hero-line block">Le football</span>
            <span className="hero-line-delay block text-primary">rassemble.</span>
            <span className="hero-line-delay-2 block">Jésus transforme.</span>
          </h1>

          <div className="hero-line-delay-2 mt-7 flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-sm leading-7 text-muted-foreground">
              Foi, jeunesse et fraternité. Une initiative chrétienne qui fait du sport un chemin vers Jésus-Christ.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/actualites"
                className="inline-flex items-center gap-3 bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground transition-transform hover:-translate-y-1"
              >
                Nos reportages <ArrowUpRight className="size-4" />
              </Link>
              <Link
                to="/mission"
                className="inline-flex items-center bg-background/25 px-6 py-4 text-xs font-bold uppercase tracking-widest text-foreground backdrop-blur-md transition-colors hover:bg-background/45"
              >
                Notre mission
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-between text-[0.6rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          <span>Foi • Jeunesse • Unité • Fair-play</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              className="inline-flex items-center gap-2 text-primary transition-opacity hover:opacity-75"
              aria-label={playing ? "Mettre la vidéo en pause" : "Lire la vidéo"}
            >
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
              <span className="hidden sm:inline">{playing ? "Pause vidéo" : "Lire vidéo"}</span>
            </button>
            <ArrowDown className="size-4 text-primary" />
          </div>
        </div>
      </div>
    </section>
  );
}
