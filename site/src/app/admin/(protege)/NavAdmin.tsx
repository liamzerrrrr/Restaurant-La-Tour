"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavAdmin({ liens }: { liens: { href: string; libelle: string }[] }) {
  const chemin = usePathname();
  // L'onglet actif est celui dont l'adresse correspond le mieux (le plus long préfixe).
  const correspond = (href: string) =>
    href === "/admin" ? chemin === "/admin" : chemin === href || chemin.startsWith(href + "/") || (href === "/admin/registre" && chemin.startsWith("/admin/bons/"));
  const meilleur = liens.filter((l) => correspond(l.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav aria-label="Espace équipe" className="border-t border-white/10">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3">
        {liens.map((l) => {
          const actif = l.href === meilleur;
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={actif ? "page" : undefined}
                className={`block whitespace-nowrap border-b-2 px-3 py-3 text-sm transition-colors ${
                  actif ? "border-cuivre text-white" : "border-transparent text-white/70 hover:text-white"
                }`}
              >
                {l.libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
