import Link from "next/link";
import { Logo } from "./Logo";
import { HORAIRES, MAISON, RESERVATION_EN_LIGNE } from "@/lib/maison";

export function PiedDePage() {
  return (
    <footer className="bg-nuit-profond pb-20 text-sm text-creme/70 lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div className="text-creme">
          <Logo taille="grande" />
          <p className="mt-6 max-w-xs leading-relaxed text-creme/70">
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
          <a href={MAISON.itineraire} target="_blank" rel="noopener noreferrer" className="lien-trait mt-3 inline-block text-creme">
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
            <span className="text-creme/50">{HORAIRES.fermeture}.</span>
          </p>
        </div>

        <div>
          <p className="surtitre text-or">Réservation</p>
          <a href={`tel:${MAISON.telephoneLien}`} className="titre mt-3 block text-2xl text-creme">
            {MAISON.telephone}
          </a>
          {RESERVATION_EN_LIGNE && (
            <Link href="/reserver" className="lien-trait mt-2 inline-block text-creme">
              Réserver en ligne
            </Link>
          )}
          <ul className="mt-6 flex gap-5">
            <li>
              <a href={MAISON.reseaux.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-creme">
                Instagram
              </a>
            </li>
            <li>
              <a href={MAISON.reseaux.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-creme">
                Facebook
              </a>
            </li>
            <li>
              <a href={MAISON.reseaux.tripadvisor} target="_blank" rel="noopener noreferrer" className="hover:text-creme">
                Tripadvisor
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-creme/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-creme/50 sm:px-8">
          <p>© {new Date().getFullYear()} {MAISON.societe.raison}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/partenaires" className="hover:text-creme">
                Partenaires
              </Link>
            </li>
            <li>
              <Link href="/conditions-cartes-cadeaux" className="hover:text-creme">
                Conditions bon cadeau
              </Link>
            </li>
            <li>
              <Link href="/mentions-legales" className="hover:text-creme">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-creme">
                Confidentialité
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
