"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/** Fond photographique en fondu enchaîné, avec un léger zoom (s'arrête si l'on préfère moins d'animations). */
export function Diaporama({ images, intervalle = 6000 }: { images: { src: string; alt: string }[]; intervalle?: number }) {
  const [actif, setActif] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || images.length < 2) return;
    const t = setInterval(() => setActif((i) => (i + 1) % images.length), intervalle);
    return () => clearInterval(t);
  }, [images.length, intervalle]);

  return (
    <div className="absolute inset-0 -z-20">
      {images.map((im, i) => (
        <div
          key={im.src}
          className={`absolute inset-0 transition-opacity duration-[2000ms] ease-in-out ${i === actif ? "opacity-100" : "opacity-0"}`}
          aria-hidden={i !== actif}
        >
          <Image
            src={im.src}
            alt={im.alt}
            fill
            priority={i === 0}
            sizes="100vw"
            className={`object-cover transition-transform ease-out ${i === actif ? "scale-100 duration-[8000ms]" : "scale-110 duration-0"}`}
          />
        </div>
      ))}
      <div className="absolute bottom-8 right-5 z-10 flex gap-2 sm:right-8" aria-hidden>
        {images.map((im, i) => (
          <span key={im.src} className={`h-px transition-all duration-700 ${i === actif ? "w-10 bg-or" : "w-4 bg-white/40"}`} />
        ))}
      </div>
    </div>
  );
}
