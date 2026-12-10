import { NextResponse } from "next/server";
import { schemaOffre } from "@/lib/offre";
import { lireReglages } from "@/lib/reglages";
import { aujourdhuiParis } from "@/lib/dates";
import { stripe } from "@/lib/stripe";
import { env } from "@/lib/env";
import { formaterEuros } from "@/lib/montant";

/**
 * Le formulaire Offrir arrive ici. On revalide tout côté serveur, puis on ouvre
 * une page de paiement Stripe. Aucun bon n'est créé à ce stade : il naîtra
 * seulement quand Stripe confirmera le paiement (voir le webhook).
 */
export async function POST(requete: Request) {
  const reglages = await lireReglages();
  if (!reglages.ventesOuvertes) {
    return NextResponse.json({ erreur: "La vente de cartes cadeaux est momentanément fermée." }, { status: 409 });
  }

  let corps: unknown;
  try {
    corps = await requete.json();
  } catch {
    return NextResponse.json({ erreur: "Requête illisible." }, { status: 400 });
  }

  const resultat = schemaOffre({
    minEuros: reglages.montantMinEuros,
    maxEuros: reglages.montantMaxEuros,
    aujourdhui: aujourdhuiParis(),
  }).safeParse(corps);

  if (!resultat.success) {
    const champs: Record<string, string> = {};
    for (const probleme of resultat.error.issues) {
      const cle = String(probleme.path[0] ?? "formulaire");
      champs[cle] ??= probleme.message;
    }
    return NextResponse.json({ erreur: "Vérifiez les champs indiqués.", champs }, { status: 422 });
  }

  const o = resultat.data;
  const base = env.siteUrl();

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      customer_email: o.acheteurEmail,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: o.montant,
            product_data: {
              name: `Carte cadeau Restaurant La Tour — ${formaterEuros(o.montant)}`,
              description: `Valable ${reglages.dureeValiditeMois} mois, utilisable en une fois sur toute la carte.`,
            },
          },
        },
      ],
      // Tout ce qu'il faudra pour émettre le bon voyage avec le paiement.
      metadata: {
        type: "carte_cadeau",
        acheteur_nom: o.acheteurNom,
        beneficiaire_nom: o.beneficiaireNom ?? "",
        beneficiaire_email: o.envoyerA === "beneficiaire" ? (o.beneficiaireEmail ?? "") : "",
        message: o.message ?? "",
        envoyer_a: o.envoyerA,
        date_envoi: o.envoyerA === "beneficiaire" ? (o.dateEnvoi ?? "") : "",
      },
      payment_intent_data: { description: "Carte cadeau Restaurant La Tour" },
      success_url: `${base}/offrir/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/offrir?paiement=annule`,
    });

    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("Création de la session Stripe impossible", e);
    return NextResponse.json({ erreur: "Le paiement n’a pas pu démarrer. Réessayez dans un instant." }, { status: 502 });
  }
}
