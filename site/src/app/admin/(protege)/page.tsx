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
  const [{ data: resas }, { data: reglages }, { data: fermetures }] = await Promise.all([
    db.from("reservations").select("service, couverts, statut").eq("jour", jour),
    db.from("reglages_resa").select("capacite_service").single(),
    db.from("fermetures").select("service").lte("du", jour).gte("au", jour),
  ]);

  const services = (["midi", "soir"] as const).map((s) => {
    const actives = (resas ?? []).filter((r) => r.service === s && r.statut !== "annulee");
    return {
      libelle: s === "midi" ? "Déjeuner" : "Dîner",
      couverts: actives.reduce((t, r) => t + r.couverts, 0),
      tables: actives.length,
      ferme: (fermetures ?? []).some((f) => !f.service || f.service === s),
    };
  });

  const date = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${jour}T12:00:00Z`));

  return (
    <Accueil
      prenom={membre.nom.split(" ")[0]}
      date={date}
      services={services}
      capacite={reglages?.capacite_service ?? 40}
      estGerant={membre.role === "gerant"}
    />
  );
}
