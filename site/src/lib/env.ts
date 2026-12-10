import "server-only";

/**
 * Variables d'environnement côté serveur. Aucune clé secrète n'est jamais
 * envoyée au navigateur : seules les variables NEXT_PUBLIC_* le sont.
 */
function lire(nom: string): string {
  const valeur = process.env[nom];
  if (!valeur) throw new Error(`Variable d'environnement manquante : ${nom}`);
  return valeur;
}

export const env = {
  siteUrl: () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  supabaseUrl: () => lire("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: () => lire("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseServiceKey: () => lire("SUPABASE_SERVICE_ROLE_KEY"),
  stripeSecretKey: () => lire("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: () => lire("STRIPE_WEBHOOK_SECRET"),
  resendApiKey: () => lire("RESEND_API_KEY"),
  emailExpediteur: () => lire("EMAIL_EXPEDITEUR"),
  emailGerants: () => (process.env.EMAIL_GERANTS ?? "").split(",").map((e) => e.trim()).filter(Boolean),
  cronSecret: () => lire("CRON_SECRET"),
  /** Où arrivent les demandes de contact et les nouvelles réservations (par défaut : les gérants). */
  emailContact: () => {
    const liste = (process.env.EMAIL_CONTACT ?? process.env.EMAIL_GERANTS ?? "").split(",").map((e) => e.trim()).filter(Boolean);
    return liste.length ? liste : ["tony.mattu0017@orange.fr"];
  },
};
