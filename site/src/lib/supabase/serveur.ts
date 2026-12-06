import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

/**
 * Client « serveur du site » : clé service_role, seule autorisée à émettre un
 * bon payé. N'est utilisé que dans les routes serveur (webhook Stripe, envois).
 */
export function supabaseService() {
  return createClient(env.supabaseUrl(), env.supabaseServiceKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Client public, en lecture : sert à lire les réglages de la page Offrir. */
export function supabasePublic() {
  return createClient(env.supabaseUrl(), env.supabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Client du back-office : agit au nom de la personne connectée. Les droits
 * (gérant ou salle) sont vérifiés par la base, pas par l'interface.
 */
export async function supabaseConnecte() {
  const magasin = await cookies();
  return createServerClient(env.supabaseUrl(), env.supabaseAnonKey(), {
    cookies: {
      getAll: () => magasin.getAll(),
      setAll: (liste) => {
        try {
          liste.forEach(({ name, value, options }) => magasin.set(name, value, options));
        } catch {
          // Appelé depuis un composant serveur : le middleware rafraîchit la session.
        }
      },
    },
  });
}
