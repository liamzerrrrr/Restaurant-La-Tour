"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { MAISON } from "@/lib/maison";

const LIENS = [
  { href: "/la-carte", libelle: "La carte" },
  { href: "/le-restaurant", libelle: "Le restaurant" },
  { href: "/montady", libelle: "Montady" },
  { href: "/offrir", libelle: "Offrir" },
  { href: "/contact", libelle: "Contact" },
];

/**
 * Sur l'accueil, la barre est transparente au-dessus de la grande photo, puis
 * se pose en gris nuit au défilement. Ailleurs, elle est d'emblée opaque.
 */
export function Navigation() {
  const chemin = usePathname();
  const accueil = chemin === "/";
  const [defile, setDefile] = useState(false);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 40);
    surDefilement();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  useEffect(() => setOuvert(false), [chemin]);
  useEffect(() => {
    document.body.style.overflow = ouvert ? "hidden" : "";
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [ouvert]);

  const transparent = accueil && !defile && !ouvert;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 text-white transition-[background-color,padding,box-shadow] duration-500 ${
          transparent ? "bg-transparent py-5" : "bg-nuit/95 py-3 shadow-[0_1px_0_rgb(255_255_255/0.06)] backdrop-blur"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link href="/" aria-label="Restaurant La Tour, accueil" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Principale" className="hidden lg:block">
            <ul className="flex items-center gap-8 text-[0.8rem] uppercase tracking-[0.16em]">
              {LIENS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={chemin.startsWith(l.href) ? "page" : undefined} className="lien-trait pb-1 text-white/85 hover:text-white">
                    {l.libelle}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/reserver" className="btn !min-h-11 !px-5 text-[0.75rem]">
              Réserver
            </Link>
            <button
              type="button"
              onClick={() => setOuvert((o) => !o)}
              aria-expanded={ouvert}
              aria-controls="menu-mobile"
              aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
              className="flex size-11 items-center justify-center lg:hidden"
            >
              <span className="relative block h-3 w-6" aria-hidden>
                <span className={`absolute left-0 h-px w-6 bg-white transition-transform duration-300 ${ouvert ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-6 bg-white transition-transform duration-300 ${ouvert ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-mobile"
        hidden={!ouvert}
        className="fixed inset-0 z-30 flex flex-col bg-nuit-profond px-6 pb-10 pt-28 text-white lg:hidden"
      >
        <nav aria-label="Menu mobile">
          <ul className="space-y-5">
            {LIENS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="titre text-4xl">
                  {l.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto space-y-2 text-sm text-white/70">
          <a href={`tel:${MAISON.telephoneLien}`} className="block text-lg text-white">
            {MAISON.telephone}
          </a>
          <p>
            {MAISON.adresse}, {MAISON.ville}
          </p>
        </div>
      </div>
    </>
  );
}
