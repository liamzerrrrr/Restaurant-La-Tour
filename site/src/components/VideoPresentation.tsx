"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Vidéo de présentation : elle démarre seule, sans le son, quand elle arrive à
 * l'écran, et se met en pause quand on la quitte. Rien n'est téléchargé avant.
 * Si les animations sont réduites, elle attend qu'on appuie sur lecture.
 */
export function VideoPresentation({ poster, webm, mp4, libelle }: { poster: string; webm: string; mp4: string; libelle: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [muette, setMuette] = useState(true);

  useEffect(() => {
    const v = video.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.4 },
    );
    obs.observe(v);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="relative">
      <video
        ref={video}
        muted={muette}
        loop
        playsInline
        controls
        preload="none"
        poster={poster}
        onVolumeChange={(e) => setMuette(e.currentTarget.muted)}
        className="aspect-video w-full bg-nuit-profond"
        aria-label={libelle}
      >
        <source src={webm} type="video/webm" />
        <source src={mp4} type="video/mp4" />
      </video>
      {muette && (
        <button
          type="button"
          onClick={() => {
            const v = video.current;
            if (!v) return;
            v.muted = false;
            setMuette(false);
            v.play().catch(() => {});
          }}
          className="absolute top-4 right-4 flex items-center gap-2 bg-nuit/70 px-4 py-2 text-xs uppercase tracking-[0.14em] text-creme backdrop-blur hover:bg-nuit"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" />
          </svg>
          Activer le son
        </button>
      )}
    </div>
  );
}
