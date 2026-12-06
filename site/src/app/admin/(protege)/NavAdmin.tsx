"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavAdmin({ liens }: { liens: { href: string; libelle: string }[] }) {
  const chemin = usePathname();
  return (
    <nav aria-label="Espace équipe" className="border-t border-white/10">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3">
        {liens.map((l) => {
          const actif = chemin === l.href || chemin.startsWith(l.href + "/") || (l.href === "/admin/registre" && chemin.startsWith("/admin/bons/"));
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
