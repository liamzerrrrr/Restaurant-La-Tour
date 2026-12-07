import type { Metadata } from "next";
import { MAISON } from "@/lib/maison";

export const metadata: Metadata = { title: "Confidentialité", robots: { index: false } };

/* PROJET À FAIRE RELIRE avant la mise en ligne (durées de conservation à valider avec le restaurant). */
export default function PageConfidentialite() {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-24 pt-36 sm:px-8">
      <h1 className="titre text-5xl text-nuit">Vos données personnelles</h1>
      <div className="mt-10 space-y-8 leading-relaxed [&_h2]:titre [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:text-nuit">
        <section>
          <h2>Ce que nous collectons, et pourquoi</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-normal text-nuit">Réservation</strong> : nom, téléphone, e-mail et message, pour tenir votre table, vous
              envoyer la confirmation, un rappel la veille et, le lendemain, une invitation à donner votre avis.
            </li>
            <li>
              <strong className="font-normal text-nuit">Carte cadeau</strong> : noms et e-mails de l’acheteur et du bénéficiaire, pour émettre,
              envoyer et contrôler la carte. Le paiement est traité par Stripe ; nous ne voyons jamais vos coordonnées bancaires.
            </li>
            <li>
              <strong className="font-normal text-nuit">Demande de contact ou de devis</strong> : les informations du formulaire, pour vous
              répondre.
            </li>
          </ul>
        </section>
        <section>
          <h2>Combien de temps</h2>
          <p>
            Réservations : un an après la date du repas. Cartes cadeaux : trois ans après leur fin de validité, pour les besoins comptables.
            Demandes de contact : le temps de traiter la demande.
          </p>
        </section>
        <section>
          <h2>Qui y a accès</h2>
          <p>
            L’équipe du restaurant et nos prestataires techniques, chacun pour sa mission : Netlify (hébergement du site), Supabase
            (base de données, Union européenne), Stripe (paiement), Resend (envoi des e-mails). Aucune donnée n’est vendue ni utilisée pour de la
            publicité.
          </p>
        </section>
        <section>
          <h2>Cookies</h2>
          <p>Ce site n’utilise aucun cookie publicitaire ni de mesure d’audience. Seul l’espace équipe dépose un cookie de connexion.</p>
        </section>
        <section>
          <h2>Vos droits</h2>
          <p>
            Vous pouvez consulter, corriger ou faire effacer vos données en écrivant à {MAISON.email} ou au {MAISON.adresse}, {MAISON.ville}.
            Vous pouvez aussi saisir la CNIL (cnil.fr).
          </p>
        </section>
      </div>
    </main>
  );
}
