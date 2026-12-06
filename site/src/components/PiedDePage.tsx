import Link from "next/link";
import { Logo } from "./Logo";
import { HORAIRES, MAISON } from "@/lib/maison";

export function PiedDePage() {
  return (
    <footer className="bg-nuit-profond pb-20 text-sm text-white/70 lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div className="text-white">
          <Logo taille="grande" />
          <p className="mt-6 max-w-xs leading-relaxed text-white/70">
            Cuisine de saison du chef {MAISON.chef}, face à l’étang de Montady, au pied de la tour.
          </p>
        </div>

        <div>
          <p className="surtitre text-or">Nous trouver</p>
          <address className="mt-4 not-italic leading-relaxed">
            {MAISON.adresse}
            <br />
            {MAISON.ville}
          </address>
          <a href={MAISON.itineraire} target="_blank" rel="noopener noreferrer" className="lien-trait mt-3 inline-block text-white">
            Itinéraire
          </a>
        </div>

        <div>
          <p className="surtitre text-or">Horaires</p>
          <p className="mt-4 leading-relaxed">
            Midi : 12 h – 13 h 15
            <br />
            Soir : 19 h 15 – 20 h 30
            <br />
            <span className="text-white/50">{HORAIRES.fermeture}.</span>
          </p>
        </div>

        <div>
          <p className="surtitre text-or">Réservation</p>
          <a href={`tel:${MAISON.telephoneLien}`} className="titre mt-3 block text-2xl text-white">
            {MAISON.telephone}
          </a>
          <Link href="/reserver" className="lien-trait mt-2 inline-block text-white">
            Réserver en ligne
          </Link>
          <ul className="mt-6 flex gap-5">
            <li>
              <a href={MAISON.reseaux.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Instagram
              </a>
            </li>
            <li>
              <a href={MAISON.reseaux.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Facebook
              </a>
            </li>
            <li>
              <a href={MAISON.reseaux.tripadvisor} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Tripadvisor
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-white/50 sm:px-8">
          <p>© {new Date().getFullYear()} {MAISON.societe.raison}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/partenaires" className="hover:text-white">
                Partenaires
              </Link>
            </li>
            <li>
              <Link href="/conditions-cartes-cadeaux" className="hover:text-white">
                Cartes cadeaux
              </Link>
            </li>
            <li>
              <Link href="/mentions-legales" className="hover:text-white">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-white">
                Confidentialité
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
