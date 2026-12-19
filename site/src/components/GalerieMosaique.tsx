"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES_GALERIE, type CategorieGalerie, type PhotoGalerie } from "@/lib/galerie";

/** Mosaïque filtrable par catégorie ; un clic ouvre la photo en grand (flèches, Échap, glisser sur téléphone). */
export function GalerieMosaique({ photos }: { photos: PhotoGalerie[] }) {
  const [filtre, setFiltre] = useState<CategorieGalerie | null>(null);
  const [ouverte, setOuverte] = useState<number | null>(null);
  const dialogue = useRef<HTMLDialogElement>(null);
  const departDoigt = useRef<number | null>(null);

  const visibles = filtre ? photos.filter((ph) => ph.categorie === filtre) : photos;
  const categories = CATEGORIES_GALERIE.filter((c) => photos.some((ph) => ph.categorie === c));

  const fermer = useCallback(() => setOuverte(null), []);
  const decaler = useCallback(
    (pas: number) => setOuverte((i) => (i === null ? i : (i + pas + visibles.length) % visibles.length)),
    [visibles.length],
  );

  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    if (ouverte !== null && !d.open) d.showModal();
    if (ouverte === null && d.open) d.close();
  }, [ouverte]);

  useEffect(() => {
    if (ouverte === null) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") decaler(1);
      if (e.key === "ArrowLeft") decaler(-1);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouverte, decaler]);

  const photo = ouverte !== null ? visibles[ouverte] : null;

  return (
    <>
      <div role="group" aria-label="Filtrer les photos" className="flex flex-wrap justify-center gap-2 sm:gap-3">
        {[null, ...categories].map((c) => {
          const actif = filtre === c;
          return (
            <button
              key={c ?? "tout"}
              type="button"
              onClick={() => setFiltre(c)}
              aria-pressed={actif}
              className={`min-h-11 border px-4 text-[0.75rem] uppercase tracking-[0.14em] transition-colors sm:px-5 ${
                actif ? "border-nuit bg-nuit text-creme" : "border-trait text-nuit hover:border-cuivre hover:text-cuivre-fonce"
              }`}
            >
              {c ?? "Tout voir"}
            </button>
          );
        })}
      </div>

      <ul className="mt-12 columns-2 gap-3 sm:gap-4 lg:columns-3 [&>li]:mb-3 sm:[&>li]:mb-4">
        {visibles.map((ph, i) => (
          <li key={ph.src} className="break-inside-avoid">
            <button
              type="button"
              onClick={() => setOuverte(i)}
              className="group relative block w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cuivre"
              aria-label={`Agrandir : ${ph.alt}`}
            >
              <Image
                src={ph.src}
                alt={ph.alt}
                width={ph.l}
                height={ph.h}
                sizes="(min-width: 1024px) 30vw, 50vw"
                priority={i < 2}
                className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
              />
              {ph.legende && (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-nuit/85 to-transparent px-4 pb-4 pt-12 text-left text-sm leading-snug text-creme opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {ph.legende}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogue}
        onClose={fermer}
        onClick={(e) => e.target === e.currentTarget && fermer()}
        aria-label={photo?.alt ?? "Photo"}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-nuit-profond/95 p-0 text-creme backdrop:bg-nuit-profond/80"
        onTouchStart={(e) => (departDoigt.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (departDoigt.current === null) return;
          const ecart = e.changedTouches[0].clientX - departDoigt.current;
          if (Math.abs(ecart) > 50) decaler(ecart < 0 ? 1 : -1);
          departDoigt.current = null;
        }}
      >
        {photo && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-4 py-16 sm:px-20" onClick={(e) => e.target === e.currentTarget && fermer()}>
            <div className="relative h-full max-h-[80dvh] w-full">
              <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <p className="max-w-2xl text-center text-sm text-creme/80">
              {photo.legende ?? photo.alt}
              <span className="ml-3 text-creme/50">
                {ouverte! + 1} / {visibles.length}
              </span>
            </p>
          </div>
        )}
        <button type="button" onClick={fermer} aria-label="Fermer" className="absolute right-3 top-3 flex size-12 items-center justify-center text-3xl text-creme/80 hover:text-creme">
          ×
        </button>
        {visibles.length > 1 && (
          <>
            <button type="button" onClick={() => decaler(-1)} aria-label="Photo précédente" className="absolute left-1 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center text-4xl text-creme/70 hover:text-creme sm:left-4">
              ‹
            </button>
            <button type="button" onClick={() => decaler(1)} aria-label="Photo suivante" className="absolute right-1 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center text-4xl text-creme/70 hover:text-creme sm:right-4">
              ›
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
