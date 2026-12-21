"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { exigerGerant, messageErreur } from "@/lib/admin";
import { normaliserTable, tailleParDefaut, type TablePlan } from "@/lib/plan";

type Resultat = { erreur?: string };

const uuid = z.string().uuid();
const idSalle = z.string().regex(/^[a-z0-9-]{2,30}$/);

const rafraichir = () => {
  revalidatePath("/admin/reservations/plan");
  revalidatePath("/admin/reservations");
  revalidatePath("/reserver");
};

export async function enregistrerSalle(id: string, champs: { nom: string; active: boolean; reservable_en_ligne: boolean; largeur: number; hauteur: number }): Promise<Resultat> {
  await exigerGerant();
  const r = z
    .object({
      nom: z.string().trim().min(2, "Nom trop court.").max(40),
      active: z.boolean(),
      reservable_en_ligne: z.boolean(),
      largeur: z.number().int().min(6).max(60),
      hauteur: z.number().int().min(6).max(60),
    })
    .safeParse(champs);
  if (!idSalle.safeParse(id).success || !r.success) return { erreur: r.success ? "Salle introuvable." : r.error.issues[0].message };
  const db = await supabaseConnecte();
  const { error } = await db.from("salles").update(r.data).eq("id", id);
  if (error) return { erreur: messageErreur(error) };
  rafraichir();
  return {};
}

export async function deplacerTable(id: string, x: number, y: number): Promise<Resultat> {
  await exigerGerant();
  if (!uuid.safeParse(id).success || !(x >= 0 && x < 60) || !(y >= 0 && y < 60)) return { erreur: "Position invalide." };
  const db = await supabaseConnecte();
  const { error } = await db.from("tables_salle").update({ x, y }).eq("id", id);
  if (error) return { erreur: messageErreur(error) };
  rafraichir();
  return {};
}

const schemaTable = z.object({
  nom: z.string().trim().min(1, "Donnez un nom à la table.").max(12, "12 caractères au plus."),
  places: z.number().int().min(1, "Au moins 1 place.").max(20),
  forme: z.enum(["rect", "rond"]),
  largeur: z.number().min(1).max(12),
  hauteur: z.number().min(1).max(12),
  active: z.boolean(),
});

export async function enregistrerTable(id: string, champs: z.input<typeof schemaTable>): Promise<Resultat> {
  await exigerGerant();
  const r = schemaTable.safeParse(champs);
  if (!uuid.safeParse(id).success || !r.success) return { erreur: r.success ? "Table introuvable." : r.error.issues[0].message };
  const db = await supabaseConnecte();
  const { error } = await db.from("tables_salle").update(r.data).eq("id", id);
  if (error) return { erreur: error.code === "23505" ? "Une autre table de cette salle porte déjà ce nom." : messageErreur(error) };
  rafraichir();
  return {};
}

export async function ajouterTable(salleId: string, places: number): Promise<Resultat & { table?: TablePlan }> {
  await exigerGerant();
  if (!idSalle.safeParse(salleId).success || !Number.isInteger(places) || places < 1 || places > 20) return { erreur: "Table invalide." };
  const db = await supabaseConnecte();
  const { data: existantes } = await db.from("tables_salle").select("nom").eq("salle_id", salleId);
  const prefixe = salleId.slice(0, 1).toUpperCase();
  const noms = new Set((existantes ?? []).map((t) => t.nom));
  let n = 1;
  while (noms.has(`${prefixe}${n}`)) n++;
  const { data, error } = await db
    .from("tables_salle")
    .insert({ salle_id: salleId, nom: `${prefixe}${n}`, places, x: 0.5, y: 0.5, ...tailleParDefaut(places) })
    .select("*")
    .single();
  if (error) return { erreur: messageErreur(error) };
  rafraichir();
  return { table: normaliserTable(data) };
}

export async function supprimerTable(id: string): Promise<Resultat> {
  await exigerGerant();
  if (!uuid.safeParse(id).success) return { erreur: "Table introuvable." };
  const db = await supabaseConnecte();
  const { error } = await db.from("tables_salle").delete().eq("id", id);
  if (error) return { erreur: messageErreur(error) };
  rafraichir();
  return {};
}

/** Relie deux tables (on peut les coller) ou défait la liaison. */
export async function basculerLiaison(a: string, b: string, relier: boolean): Promise<Resultat> {
  await exigerGerant();
  if (!uuid.safeParse(a).success || !uuid.safeParse(b).success || a === b) return { erreur: "Tables invalides." };
  const [table_a, table_b] = a < b ? [a, b] : [b, a];
  const db = await supabaseConnecte();
  const { error } = relier
    ? await db.from("liaisons_tables").upsert({ table_a, table_b }, { ignoreDuplicates: true })
    : await db.from("liaisons_tables").delete().eq("table_a", table_a).eq("table_b", table_b);
  if (error) return { erreur: messageErreur(error) };
  rafraichir();
  return {};
}
