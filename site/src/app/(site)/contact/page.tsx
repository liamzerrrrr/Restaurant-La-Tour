import type { Metadata } from "next";
import { EnTetePage } from "@/components/EnTetePage";
import { HORAIRES, MAISON } from "@/lib/maison";
import { FormulaireContact } from "./FormulaireContact";

export const metadata: Metadata = {
  title: "Contact et devis",
  description: "Contactez le Restaurant La Tour à Montady : réservation, repas de famille, baptême, communion, banquet, demande de devis.",
};

export default function PageContact() {
  return (
    <main>
      <EnTetePage surtitre="Nous écrire, nous appeler" titre="Contact" intro="Une question, un repas de famille, un banquet ? Nous vous répondons rapidement." />
      <section className="mx-auto grid max-w-7xl gap-16 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-10">
          <div>
            <p className="surtitre text-cuivre-fonce">Par téléphone</p>
            <a href={`tel:${MAISON.telephoneLien}`} className="titre mt-3 block text-4xl text-nuit">
              {MAISON.telephone}
            </a>
            <p className="mt-2 text-sm text-anthracite/70">Le plus simple pour une réservation de dernière minute ou un groupe.</p>
          </div>
          <div>
            <p className="surtitre text-cuivre-fonce">Adresse</p>
            <address className="titre mt-3 text-2xl not-italic leading-snug text-nuit">
              {MAISON.adresse}
              <br />
              {MAISON.ville}
            </address>
            <a href={MAISON.itineraire} target="_blank" rel="noopener noreferrer" className="lien-trait mt-3 inline-block text-cuivre-fonce">
              Itinéraire
            </a>
          </div>
          <div>
            <p className="surtitre text-cuivre-fonce">Horaires</p>
            <ul className="mt-3 space-y-1">
              <li>{HORAIRES.midi}</li>
              <li>{HORAIRES.soir}</li>
              <li>Bar : {HORAIRES.bar.toLowerCase()}</li>
              <li className="text-anthracite/70">{HORAIRES.fermeture}.</li>
            </ul>
          </div>
        </div>
        <FormulaireContact />
      </section>
    </main>
  );
}
