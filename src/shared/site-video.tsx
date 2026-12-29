"use client";

import { useEffect, useRef } from "react";

import type { Video } from "@/content/videos";

export function SiteVideo({ video }: { video: Video }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    element.muted = true;
    let inView = false;
    let stoppedByVisitor = false;
    const onPause = () => {
      stoppedByVisitor = inView;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? false;
        if (!inView) element.pause();
        else if (!stoppedByVisitor && !element.ended) element.play().catch(() => undefined);
      },
      { threshold: 0.6 },
    );
    element.addEventListener("pause", onPause);
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.removeEventListener("pause", onPause);
    };
  }, []);

  return (
    <video
      ref={ref}
      className="border-signature border-ink bg-paper-light block aspect-video w-full"
      src={`/media/${video.file}.mp4`}
      poster={`/media/${video.file}.webp`}
      width={1920}
      height={1080}
      aria-label={video.label}
      preload="none"
      controls
      muted
      playsInline
    />
  );
}
