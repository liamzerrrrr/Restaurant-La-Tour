import "server-only";
import Stripe from "stripe";
import { env } from "@/lib/env";

let instance: Stripe | null = null;

export function stripe(): Stripe {
  instance ??= new Stripe(env.stripeSecretKey(), { appInfo: { name: "Restaurant La Tour - cartes cadeaux" /* en-tête HTTP : ASCII seulement */ } });
  return instance;
}
