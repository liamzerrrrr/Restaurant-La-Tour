"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconeAccueil, IconeCadeau, IconeCalendrier, IconeReglages, IconeSac, IconeScanner } from "./Icones";

export type Rubrique = "accueil" | "reservations" | "cartes" | "commandes" | "reglages" | "valider";

/** Chaque page de l'espace équipe appartient à une des 4 rubriques (+ « Valider »). */
export function rubriqueDe(chemin: string): Rubrique {
  if (chemin === "/admin") return "accueil";
  if (chemin.startsWith("/admin/valider")) return "valider";
  if (["/admin/parametres", "/admin/reglages", "/admin/equipe", "/admin/reservations/reglages", "/admin/reservations/plan"].some((p) => chemin.startsWith(p))) return "reglages";
  if (chemin.startsWith("/admin/reservations")) return "reservations";
  if (chemin.startsWith("/admin/commandes")) return "commandes";
  return "cartes"; // registre, fiche d'un bon, vente sur place
}

type Lien = { href: string; libelle: string; rubrique: Rubrique; Icone: () => React.ReactNode };

const LIENS: Lien[] = [
  { href: "/admin", libelle: "Accueil", rubrique: "accueil", Icone: IconeAccueil },
  { href: "/admin/reservations", libelle: "Réservations", rubrique: "reservations", Icone: IconeCalendrier },
  { href: "/admin/registre", libelle: "Cartes cadeaux", rubrique: "cartes", Icone: IconeCadeau },
];
// Saisonnier : onglet en haut sur ordinateur ; sur téléphone, on y accède depuis l'accueil.
const COMMANDES: Lien = { href: "/admin/commandes", libelle: "Foie gras", rubrique: "commandes", Icone: IconeSac };
const REGLAGES: Lien = { href: "/admin/parametres", libelle: "Réglages", rubrique: "reglages", Icone: IconeReglages };

/** Onglets en haut, sur ordinateur et tablette. */
export function NavAdmin({ estGerant }: { estGerant: boolean }) {
  const actif = rubriqueDe(usePathname());
  const liens = estGerant ? [...LIENS, COMMANDES, REGLAGES] : [...LIENS, COMMANDES];
  return (
    <nav aria-label="Espace équipe" className="hidden border-t border-white/10 sm:block">
      <ul className="mx-auto flex max-w-6xl gap-1 px-3">
        {liens.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={l.rubrique === actif ? "page" : undefined}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3.5 text-[0.95rem] transition-colors ${
                l.rubrique === actif ? "border-cuivre text-white" : "border-transparent text-white/65 hover:text-white"
              }`}
            >
              <l.Icone />
              {l.libelle}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Barre d'onglets en bas, sur téléphone : tout à portée de pouce, « Valider » au centre. */
export function BarreBasAdmin({ estGerant }: { estGerant: boolean }) {
  const actif = rubriqueDe(usePathname());
  const gauche = LIENS.slice(0, 2);
  const droite = estGerant ? [LIENS[2], REGLAGES] : [LIENS[2]];
  const onglet = (l: Lien) => (
    <Link
      key={l.href}
      href={l.href}
      aria-current={l.rubrique === actif ? "page" : undefined}
      className={`flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[0.68rem] leading-none ${l.rubrique === actif ? "text-cuivre-fonce" : "text-anthracite/70"}`}
    >
      <l.Icone />
      {l.libelle === "Cartes cadeaux" ? "Cartes" : l.libelle}
    </Link>
  );
  return (
    <nav
      aria-label="Espace équipe"
      className="fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t border-trait bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-12px_rgba(0,0,0,0.25)] sm:hidden print:hidden"
    >
      {gauche.map(onglet)}
      <Link
        href="/admin/valider"
        aria-current={actif === "valider" ? "page" : undefined}
        className="-mt-5 mx-1 flex flex-1 flex-col items-center justify-center gap-1 bg-cuivre px-1 py-2 text-center text-[0.72rem] font-medium leading-none text-white shadow-md"
      >
        <IconeScanner />
        Valider
      </Link>
      {droite.map(onglet)}
    </nav>
  );
}
