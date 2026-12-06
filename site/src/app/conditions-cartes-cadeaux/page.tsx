import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { PiedDePage } from "@/components/PiedDePage";
import { MAISON } from "@/lib/maison";

export const metadata: Metadata = { title: "Conditions de vente des cartes cadeaux" };

/*
 * PROJET À FAIRE RELIRE PAR UN JURISTE AVANT LA MISE EN VENTE.
 * Les mentions entre crochets sont à compléter par le restaurant.
 * Le droit de rétractation est rédigé dans le sens le plus protecteur pour le
 * client, en attendant l'avis du juriste (voir le cahier des charges).
 */
export default function PageConditions() {
  return (
    <>
      <EnTete />
      <main className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <p className="surtitre text-cuivre-fonce">Cartes cadeaux</p>
        <h1 className="mt-3 text-3xl sm:text-4xl">Conditions de vente</h1>

        <div className="mt-10 space-y-8 leading-relaxed [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:text-anthracite">
          <section>
            <h2>1. Vendeur</h2>
            <p>
              Les cartes cadeaux sont émises par [raison sociale], exploitant le {MAISON.nom}, {MAISON.adresse}, {MAISON.ville}, SIRET [numéro],
              téléphone {MAISON.telephone}.
            </p>
          </section>

          <section>
            <h2>2. Objet</h2>
            <p>
              La carte cadeau permet de régler tout ou partie d’un repas au {MAISON.nom}, sur l’ensemble de la carte, boissons comprises. Elle
              porte un code personnel unique.
            </p>
          </section>

          <section>
            <h2>3. Montant et paiement</h2>
            <p>
              L’acheteur choisit librement le montant dans les limites affichées sur la page de vente. Le paiement se fait en ligne par carte
              bancaire, Apple Pay ou Google Pay, par l’intermédiaire de la société Stripe. Le restaurant n’a jamais accès aux coordonnées
              bancaires.
            </p>
          </section>

          <section>
            <h2>4. Envoi</h2>
            <p>
              Après paiement, la carte est envoyée par e-mail au format PDF, à l’acheteur ou, s’il l’a choisi, au bénéficiaire à la date
              indiquée. En cas de non-réception, le restaurant renvoie la carte sur simple demande.
            </p>
          </section>

          <section>
            <h2>5. Durée de validité</h2>
            <p>La carte est valable douze mois à compter de son achat. La date limite figure sur la carte. Passé cette date, elle ne peut plus être utilisée.</p>
          </section>

          <section>
            <h2>6. Utilisation</h2>
            <p>
              La carte s’utilise en une seule fois, sur présentation de son code, imprimé ou sur téléphone. Il est conseillé de réserver sa
              table et de signaler la carte lors de la réservation. Si l’addition est inférieure au montant de la carte, la différence n’est
              ni rendue ni conservée en avoir. Si elle est supérieure, le complément est réglé sur place.
            </p>
          </section>

          <section>
            <h2>7. Remboursement, perte et vol</h2>
            <p>
              La carte n’est ni remboursable ni échangeable contre des espèces, sous réserve de l’article 8. Elle peut être offerte à un tiers.
              Le restaurant ne peut être tenu responsable de l’utilisation d’un code communiqué à un tiers ; une carte déjà utilisée ne peut
              être émise à nouveau.
            </p>
          </section>

          <section>
            <h2>8. Droit de rétractation</h2>
            <p>
              Conformément au Code de la consommation, l’acheteur dispose de quatorze jours à compter de l’achat pour se rétracter, à
              condition que la carte n’ait pas été utilisée. La demande se fait par e-mail ou par téléphone ; le remboursement intervient par
              le même moyen de paiement, et la carte est alors annulée.
            </p>
          </section>

          <section>
            <h2>9. Données personnelles</h2>
            <p>
              Les noms et adresses e-mail saisis servent uniquement à émettre, envoyer et contrôler la carte. Ils sont conservés trois ans
              après la fin de validité de la carte, pour les besoins comptables, puis supprimés. Vous pouvez y accéder ou en demander
              l’effacement en écrivant au restaurant. Prestataires : Stripe (paiement), Supabase (hébergement des données, en France), Netlify
              (hébergement du site), Brevo (envoi des e-mails).
            </p>
          </section>

          <section>
            <h2>10. Litiges</h2>
            <p>
              En cas de difficulté, contactez d’abord le restaurant. À défaut d’accord, vous pouvez recourir gratuitement au médiateur de la
              consommation : [nom et coordonnées du médiateur]. Le droit français s’applique.
            </p>
          </section>
        </div>
      </main>
      <PiedDePage />
    </>
  );
}
