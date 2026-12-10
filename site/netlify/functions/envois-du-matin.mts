/**
 * Tâche planifiée Netlify : chaque matin à 6 h UTC (7 h ou 8 h à Paris),
 * déclenche l'envoi des cartes programmées pour le jour même (par exemple le
 * 24 décembre). Elle ne fait qu'appeler la route du site, protégée par
 * CRON_SECRET : toute la logique reste au même endroit.
 */
export default async () => {
  const base = process.env.URL; // adresse principale du site, fournie par Netlify
  const secret = process.env.CRON_SECRET;
  if (!base || !secret) {
    console.error("URL ou CRON_SECRET manquant : envois du matin non lancés.");
    return new Response("Configuration incomplète", { status: 500 });
  }

  const reponse = await fetch(`${base}/api/cron/envois`, {
    headers: { authorization: `Bearer ${secret}` },
  });
  const corps = await reponse.text();
  console.log(`Envois du matin : ${reponse.status} ${corps}`);
  return new Response(corps, { status: reponse.status });
};

export const config = { schedule: "0 6 * * *" };
