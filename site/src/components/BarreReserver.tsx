"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MAISON } from "@/lib/maison";

/** Barre collée en bas de l'écran sur téléphone : réserver ou appeler, en un geste. */
export function BarreReserver() {
  const chemin = usePathname();
  // Sur l'accueil, la barre n'apparaît qu'après la grande photo (qui a déjà sa barre de réservation).
  const [visible, setVisible] = useState(chemin !== "/");
  useEffect(() => {
    if (chemin !== "/") return setVisible(true);
    const maj = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    maj();
    window.addEventListener("scroll", maj, { passive: true });
    return () => window.removeEventListener("scroll", maj);
  }, [chemin]);
  if (chemin.startsWith("/reserver") || chemin.startsWith("/reservation")) return null;

  return (
    <div className={`fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-white/10 bg-nuit/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-500 lg:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}>
      <a href={`tel:${MAISON.telephoneLien}`} className="btn btn-clair flex-1 !px-3" aria-label={`Appeler le restaurant au ${MAISON.telephone}`}>
        Appeler
      </a>
      <Link href="/reserver" className="btn flex-[2]">
        Réserver une table
      </Link>
    </div>
  );
}
