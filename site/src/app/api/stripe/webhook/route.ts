import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { env } from "@/lib/env";
import { traiterSessionPayee } from "@/lib/emission";

/**
 * Stripe prévient ici qu'un paiement a abouti. C'est le SEUL endroit où un bon
 * payé en ligne est créé : jamais sur le simple retour du navigateur, qui peut
 * être fermé, rejoué ou trafiqué. La signature prouve que le message vient de
 * Stripe. Toute réponse autre que 200 fait renvoyer l'événement par Stripe.
 */
export async function POST(requete: Request) {
  const signature = requete.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ erreur: "Signature absente." }, { status: 400 });

  const corps = await requete.text();
  let evenement: Stripe.Event;
  try {
    evenement = stripe().webhooks.constructEvent(corps, signature, env.stripeWebhookSecret());
  } catch {
    return NextResponse.json({ erreur: "Signature invalide." }, { status: 400 });
  }

  if (evenement.type === "checkout.session.completed" || evenement.type === "checkout.session.async_payment_succeeded") {
    const session = evenement.data.object;
    if (session.metadata?.type !== "carte_cadeau" || session.payment_status !== "paid") {
      return NextResponse.json({ recu: true, ignore: true });
    }
    try {
      const bon = await traiterSessionPayee(session);
      return NextResponse.json({ recu: true, bon: bon.code });
    } catch (e) {
      console.error("Traitement du paiement en échec, Stripe réessaiera", e);
      return NextResponse.json({ erreur: "Traitement en échec." }, { status: 500 });
    }
  }

  return NextResponse.json({ recu: true });
}
