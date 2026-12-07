"use client";

import { useEffect, useRef, useState } from "react";

/** Vidéo muette en boucle derrière l'ouverture de l'accueil.
 *  Rendue après montage, sauf si le visiteur préfère moins d'animations
 *  ou a activé l'économie de données : la photo reste alors seule. */
export default function VideoFondAccueil({ webm, mp4, poster }: { webm: string; mp4: string; poster: string }) {
  const [afficher, setAfficher] = useState(false);
  const [prete, setPrete] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const eco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!reduit && !eco) setAfficher(true);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, [afficher]);

  if (!afficher) return null;
  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      poster={poster}
      aria-hidden
      tabIndex={-1}
      onPlaying={() => setPrete(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${prete ? "opacity-100" : "opacity-0"}`}
    >
      <source src={webm} type="video/webm" />
      <source src={mp4} type="video/mp4" />
    </video>
  );
}
