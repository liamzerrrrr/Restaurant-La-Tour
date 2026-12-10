import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigerMembre } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { aujourdhuiParis, ajouterJours, dateLongue } from "@/lib/dates";
import { formaterEuros } from "@/lib/montant";
import { dateHeure, LIBELLE_CANAL, statutAffiche } from "@/lib/fiche";
import { Pastille } from "@/components/Pastille";
import { FormAnnuler, FormProlonger, FormRenvoi } from "./Formulaires";

export const metadata: Metadata = { title: "Fiche du bon" };

const LIBELLE_ACTION: Record<string, string> = {
  creation_en_ligne: "Vendu en ligne",
  creation_sur_place: "Vendu au comptoir",
  creation_reprise_papier: "Bon papier enregistré",
  utilisation: "Encaissé en salle",
  annulation: "Annulé",
  prolongation: "Validité prolongée",
  renvoi_email: "Carte renvoyée par e-mail",
};

export default async function PageBon({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ envoye?: string }> }) {
  const membre = await exigerMembre();
  const { id } = await params;
  const { envoye } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const db = await supabaseConnecte();
  const { data: b } = await db.from("cartes_cadeaux").select("*").eq("id", id).maybeSingle();
  if (!b) notFound();

  const gerant = membre.role === "gerant";
  const { data: journal } = gerant ? await db.rpc("journal_du_bon", { p_bon: id }) : { data: null };
  const aujourdhui = aujourdhuiParis();
  const statut = statutAffiche(b.statut, b.expire_le, aujourdhui);
  const modifiable = b.statut === "actif";

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/registre" className="text-sm text-cuivre-fonce underline-offset-2 hover:underline">
        ← Registre
      </Link>

      {envoye === "1" && (
        <p role="status" className="mt-4 border-l-2 border-ok bg-white px-4 py-3">
          Bon créé et envoyé à {b.acheteur_email}.
        </p>
      )}
      {envoye === "0" && (
        <p role="alert" className="mt-4 border-l-2 border-alerte bg-white px-4 py-3">
          Bon créé, mais l’e-mail n’est pas parti. Renvoyez-le ci-dessous ou imprimez le PDF.
        </p>
      )}

      <section className="mt-4 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-lg">{b.code}</p>
            <p className="mt-2 text-5xl">{formaterEuros(b.montant_centimes)}</p>
          </div>
          <div className="text-right">
            <Pastille statut={statut} />
            {statut === "actif" && (
              <p className="mt-3">
                <Link href={`/admin/valider?code=${b.code}`} className="btn !min-h-11 bg-ok text-xs hover:!bg-[#2f5238]">
                  Encaisser
                </Link>
              </p>
            )}
          </div>
        </div>

        <dl className="mt-8 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
          <Info terme="Origine" valeur={`${LIBELLE_CANAL[b.canal as keyof typeof LIBELLE_CANAL]}${b.reference_papier ? ` (n° ${b.reference_papier})` : ""}`} />
          <Info terme="Acheté le" valeur={dateHeure(b.achete_le)} />
          <Info terme="Valable jusqu’au" valeur={dateLongue(b.expire_le)} />
          {b.utilise_le && <Info terme="Encaissé le" valeur={dateHeure(b.utilise_le)} />}
          <Info terme="Acheteur" valeur={[b.acheteur_nom, b.acheteur_email].filter(Boolean).join(" · ") || "—"} />
          <Info terme="Bénéficiaire" valeur={[b.beneficiaire_nom, b.beneficiaire_email].filter(Boolean).join(" · ") || "—"} />
          {b.canal === "en_ligne" && (
            <Info
              terme="Envoi"
              valeur={
                b.envoyer_a === "beneficiaire"
                  ? b.envoye_le
                    ? `Envoyé au bénéficiaire le ${dateHeure(b.envoye_le)}`
                    : `Programmé le ${b.date_envoi ? dateLongue(b.date_envoi) : "—"}`
                  : b.envoye_le
                    ? `Envoyé à l’acheteur le ${dateHeure(b.envoye_le)}`
                    : "En attente"
              }
            />
          )}
          {b.annule_le && <Info terme="Annulé le" valeur={`${dateHeure(b.annule_le)} — ${b.motif_annulation ?? ""}`} />}
        </dl>
        {b.message && <blockquote className="mt-6 border-l-2 border-cuivre-pale pl-4 text-sm italic">« {b.message} »</blockquote>}

        <p className="mt-8 flex flex-wrap gap-3 border-t border-trait pt-6">
          <a href={`/admin/bons/${b.id}/pdf`} className="btn btn-contour !min-h-11 text-xs" target="_blank" rel="noopener">
            Ouvrir le PDF à imprimer
          </a>
          {b.stripe_payment_intent && gerant && (
            <a
              href={`https://dashboard.stripe.com/payments/${b.stripe_payment_intent}`}
              className="btn btn-contour !min-h-11 text-xs"
              target="_blank"
              rel="noopener noreferrer"
            >
              Paiement dans Stripe
            </a>
          )}
        </p>
      </section>

      {modifiable && (
        <section className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="bg-white p-6">
            <h2 className="text-lg">Renvoyer la carte</h2>
            <p className="mt-1 text-sm text-anthracite/70">Le client ne l’a pas reçue ou l’a perdue.</p>
            <FormRenvoi id={b.id} emailParDefaut={(b.envoyer_a === "beneficiaire" ? b.beneficiaire_email : b.acheteur_email) ?? ""} />
          </div>
          {gerant && (
            <div className="space-y-6">
              <div className="bg-white p-6">
                <h2 className="text-lg">Prolonger la validité</h2>
                <FormProlonger id={b.id} min={aujourdhui} defaut={ajouterJours(b.expire_le < aujourdhui ? aujourdhui : b.expire_le, 90)} />
              </div>
              <div className="bg-white p-6">
                <h2 className="text-lg">Annuler le bon</h2>
                <p className="mt-1 text-sm text-anthracite/70">Rétractation, erreur de saisie… Le remboursement éventuel se fait dans Stripe.</p>
                <FormAnnuler id={b.id} />
              </div>
            </div>
          )}
        </section>
      )}

      {gerant && journal && journal.length > 0 && (
        <section className="mt-6 bg-white p-6">
          <h2 className="text-lg">Historique</h2>
          <ol className="mt-4 space-y-2 text-sm">
            {(journal as { le: string; action: string; qui: string | null; details: Record<string, unknown> }[]).map((j, i) => (
              <li key={i} className="flex flex-wrap gap-x-3">
                <span className="tabular-nums text-anthracite/60">{dateHeure(j.le)}</span>
                <span>{LIBELLE_ACTION[j.action] ?? j.action}</span>
                {j.qui && <span className="text-anthracite/60">par {j.qui}</span>}
                {j.action === "renvoi_email" && typeof j.details.email === "string" && <span className="text-anthracite/60">→ {j.details.email}</span>}
                {j.action === "prolongation" && typeof j.details.apres === "string" && (
                  <span className="text-anthracite/60">jusqu’au {dateLongue(j.details.apres)}</span>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

function Info({ terme, valeur }: { terme: string; valeur: string }) {
  return (
    <div>
      <dt className="text-anthracite/60">{terme}</dt>
      <dd className="mt-0.5 break-words">{valeur}</dd>
    </div>
  );
}
