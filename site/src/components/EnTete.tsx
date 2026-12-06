import Link from "next/link";
import { MAISON } from "@/lib/maison";

/**
 * En-tête commun. Le logo doré de la maison remplacera le mot « La Tour » dès
 * que son fichier vectoriel sera fourni (public/logo-la-tour.svg).
 */
export function EnTete() {
  return (
    <header className="bg-nuit text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link href={MAISON.siteActuel} className="flex flex-col leading-none" aria-label="Restaurant La Tour, retour au site">
          <span className="font-serif text-3xl italic text-[#c9a037]">La Tour</span>
          <span className="surtitre mt-1 text-[0.6rem] text-white/80">Restaurant · Montady</span>
        </Link>
        <a href={`tel:${MAISON.telephoneLien}`} className="text-sm text-white/85 transition-colors hover:text-white">
          <span className="hidden sm:inline">Réservation </span>
          {MAISON.telephone}
        </a>
      </div>
    </header>
  );
}
