import type { Metadata } from "next";
import { exigerMembre } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { aujourdhuiParis } from "@/lib/dates";
import { Accueil } from "./Accueil";

export const metadata: Metadata = { title: "Accueil" };

export default async function AccueilAdmin() {
  const membre = await exigerMembre();
  const jour = aujourdhuiParis();
  const db = await supabaseConnecte();
  const [{ data: resas }, { data: reglages }, { data: fermetures }, { data: commandes, error: erreurCommandes }] = await Promise.all([
    db.from("reservations").select("id, service, heure, nom, couverts, telephone, message, statut").eq("jour", jour).order("heure"),
    db.from("reglages_resa").select("capacite_service").single(),
    db.from("fermetures").select("service").lte("du", jour).gte("au", jour),
    db.from("commandes").select("retrait").eq("statut", "confirmee").gte("retrait", jour),
  ]);
  // Foie gras de Noël : affiché seulement quand il y a des commandes à remettre.
  const foieGras = !erreurCommandes && commandes?.length
    ? { aujourdhui: commandes.filter((c) => c.retrait === jour).length, aVenir: commandes.length }
    : null;

  const services = (["midi", "soir"] as const).map((s) => {
    const actives = (resas ?? []).filter((r) => r.service === s && r.statut !== "annulee");
    return {
      libelle: s === "midi" ? "Déjeuner" : "Dîner",
      couverts: actives.reduce((t, r) => t + r.couverts, 0),
      tables: actives.length,
      liste: actives.map((r) => ({ id: r.id, heure: r.heure.slice(0, 5), nom: r.nom, couverts: r.couverts, telephone: r.telephone, message: r.message, venue: r.statut === "venue" })),
      ferme: (fermetures ?? []).some((f) => !f.service || f.service === s),
    };
  });

  const date = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${jour}T12:00:00Z`));

  return (
    <Accueil
      prenom={membre.nom.split(" ")[0]}
      date={date}
      services={services}
      capacite={reglages?.capacite_service ?? 65}
      foieGras={foieGras}
    />
  );
}
