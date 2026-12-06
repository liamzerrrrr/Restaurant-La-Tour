import Link from "next/link";
import { MAISON } from "@/lib/maison";

export function PiedDePage() {
  return (
    <footer className="bg-nuit-profond text-sm text-white/75">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:grid-cols-3">
        <div>
          <p className="font-serif text-xl italic text-[#c9a037]">La Tour</p>
          <p className="mt-2">
            {MAISON.adresse}
            <br />
            {MAISON.ville}
          </p>
        </div>
        <div>
          <p className="surtitre text-white/50">Réservation</p>
          <p className="mt-2">
            <a href={`tel:${MAISON.telephoneLien}`} className="hover:text-white">
              {MAISON.telephone}
            </a>
          </p>
          <p className="mt-1">Fermé le mercredi, le mardi soir et le dimanche soir.</p>
        </div>
        <div className="flex flex-col gap-1 sm:items-end">
          <Link href="/conditions-cartes-cadeaux" className="hover:text-white">
            Conditions des cartes cadeaux
          </Link>
          <a href={`${MAISON.siteActuel}/mentions-legales/`} className="hover:text-white">
            Mentions légales
          </a>
          <a href={`${MAISON.siteActuel}/politique-de-confidentialite/`} className="hover:text-white">
            Confidentialité
          </a>
        </div>
      </div>
    </footer>
  );
}
