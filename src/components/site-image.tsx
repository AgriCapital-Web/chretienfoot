import { useState } from "react";
import { cn } from "@/lib/utils";

type SiteImageProps = {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

export function SiteImage({ src, alt, className, width, height, loading = "lazy", fetchPriority }: SiteImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed || !src ? "/images/image-unavailable.svg" : src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      fetchPriority={fetchPriority}
      onError={() => setFailed(true)}
      className={cn("bg-muted", className)}
    />
  );
}
