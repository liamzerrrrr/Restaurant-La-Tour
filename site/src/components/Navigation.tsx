"use client";

import Link from "next/link";
import { BoutonReserver } from "@/components/BoutonReserver";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { MAISON } from "@/lib/maison";

const LIENS = [
  { href: "/la-carte", libelle: "La carte" },
  { href: "/le-restaurant", libelle: "Le restaurant" },
  { href: "/galerie", libelle: "Galerie" },
  { href: "/montady", libelle: "Montady" },
  { href: "/offrir", libelle: "Bon cadeau" },
  { href: "/foie-gras", libelle: "Foie gras" },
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
        className={`fixed inset-x-0 top-0 z-40 text-creme transition-[background-color,padding,box-shadow] duration-500 ${
          transparent ? "bg-gradient-to-b from-nuit/70 to-transparent py-6" : "bg-nuit/95 py-3 shadow-[0_1px_0_0_rgba(213,171,147,0.18)] backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link href="/" aria-label="Restaurant La Tour, accueil" className="shrink-0">
            <Logo compact={!transparent} />
          </Link>

          <nav aria-label="Principale" className="hidden xl:block">
            <ul className="flex items-center gap-7 text-[0.8125rem] uppercase tracking-[0.14em]">
              {LIENS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={chemin.startsWith(l.href) ? "page" : undefined} className="lien-nav whitespace-nowrap text-creme/85 transition-colors hover:text-creme">
                    {l.libelle}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-5">
            <a href={`tel:${MAISON.telephoneLien}`} className="lien-nav hidden whitespace-nowrap text-[0.8125rem] tracking-[0.14em] text-creme/85 hover:text-creme 2xl:block">
              {MAISON.telephone}
            </a>
            <BoutonReserver className="btn !min-h-11 !px-5 text-[0.75rem]" libelle="Réserver" libelleTelephone="Réserver" />
            <button
              type="button"
              onClick={() => setOuvert((o) => !o)}
              aria-expanded={ouvert}
              aria-controls="menu-mobile"
              aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
              className="flex size-11 items-center justify-center xl:hidden"
            >
              <span className="relative block h-3 w-6" aria-hidden>
                <span className={`absolute left-0 h-px w-6 bg-papier transition-transform duration-300 ${ouvert ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-6 bg-papier transition-transform duration-300 ${ouvert ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-mobile"
        hidden={!ouvert}
        className="fixed inset-0 z-30 flex flex-col bg-nuit px-6 pb-10 pt-28 text-creme xl:hidden"
      >
        <nav aria-label="Menu mobile">
          <ul className="space-y-5">
            {LIENS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="titre text-4xl transition-colors hover:text-or">
                  {l.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto space-y-2 text-sm text-creme/70">
          <a href={`tel:${MAISON.telephoneLien}`} className="block text-lg text-creme">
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
