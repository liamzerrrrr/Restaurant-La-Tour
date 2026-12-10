"use client";

import { useActionState, useState, useTransition } from "react";
import { changerStatutCommande, enregistrerReglagesCommandes, type EtatReglagesCommandes } from "./actions";

export type LigneCommande = {
  id: string;
  numero: number;
  nom: string;
  telephone: string;
  message: string | null;
  nb_tradition: number;
  nb_truffe: number;
  total_euros: number;
  statut: "confirmee" | "retiree" | "annulee";
};

export function Commande({ c }: { c: LigneCommande }) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const [confirmerAnnulation, setConfirmerAnnulation] = useState(false);
  const changer = (statut: LigneCommande["statut"]) =>
    demarrer(async () => {
      const res = await changerStatutCommande(c.id, statut);
      setErreur(res.erreur ?? null);
      setConfirmerAnnulation(false);
    });

  return (
    <li className={`px-5 py-4 ${c.statut === "retiree" ? "bg-ok/5" : c.statut === "annulee" ? "opacity-50" : ""}`}>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <p className="w-14 shrink-0 text-sm tabular-nums text-anthracite/60">n° {c.numero}</p>
        <div className="min-w-0 flex-1 break-words">
          <p className={`text-lg ${c.statut === "annulee" ? "line-through" : ""}`}>{c.nom}</p>
          <p className="text-[0.95rem]">
            {c.nb_tradition > 0 && <span className="mr-3">{c.nb_tradition} × traditionnelle</span>}
            {c.nb_truffe > 0 && <span className="mr-3">{c.nb_truffe} × truffe</span>}
            <strong className="font-medium">{c.total_euros} €</strong>
          </p>
          <a href={`tel:${c.telephone.replace(/\s/g, "")}`} className="text-sm text-cuivre-fonce">
            {c.telephone}
          </a>
          {c.message && <p className="mt-1 text-sm italic text-anthracite/80">« {c.message} »</p>}
        </div>
        <div className="flex w-full flex-wrap gap-2 text-sm sm:w-auto">
          {c.statut === "confirmee" && !confirmerAnnulation && (
            <>
              <button disabled={enCours} onClick={() => changer("retiree")} className="min-h-10 border border-ok/40 px-3.5 py-2 text-ok hover:bg-ok hover:text-white">
                Retirée et payée
              </button>
              <button disabled={enCours} onClick={() => setConfirmerAnnulation(true)} className="min-h-10 border border-trait px-3.5 py-2 hover:border-alerte hover:text-alerte">
                Annuler
              </button>
            </>
          )}
          {confirmerAnnulation && (
            <>
              <button disabled={enCours} onClick={() => changer("annulee")} className="min-h-10 border border-alerte bg-alerte px-3.5 py-2 text-white">
                Oui, annuler la commande
              </button>
              <button disabled={enCours} onClick={() => setConfirmerAnnulation(false)} className="min-h-10 border border-trait px-3.5 py-2">
                Non
              </button>
            </>
          )}
          {c.statut !== "confirmee" && (
            <>
              <span className="px-2 py-1.5 text-anthracite/70">{c.statut === "retiree" ? "Retirée" : "Annulée"}</span>
              <button disabled={enCours} onClick={() => changer("confirmee")} className="min-h-10 border border-trait px-3.5 py-2 hover:border-anthracite/40">
                Rétablir
              </button>
            </>
          )}
        </div>
      </div>
      {erreur && <p className="mt-2 text-sm text-alerte">{erreur}</p>}
    </li>
  );
}

export type ValeursReglages = {
  ouvertes: boolean;
  retraitDu: string;
  retraitAu: string;
  delaiJours: number;
  prixTradition: number;
  prixTruffe: number;
  stockTradition: number | null;
  stockTruffe: number | null;
};

export function FormReglagesCommandes({ r }: { r: ValeursReglages }) {
  const [etat, action, enCours] = useActionState<EtatReglagesCommandes, FormData>(enregistrerReglagesCommandes, {});
  const champ = (id: string, libelle: string, props: React.InputHTMLAttributes<HTMLInputElement>, aide?: string) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm">
        {libelle}
      </label>
      <input id={id} name={id} className="champ" {...props} />
      {aide && <p className="mt-1 text-xs text-anthracite/60">{aide}</p>}
    </div>
  );
  return (
    <form action={action} className="mt-8 space-y-8 bg-white p-6 sm:p-8">
      <label className="flex items-start gap-3">
        <input type="checkbox" name="commandes_ouvertes" defaultChecked={r.ouvertes} className="mt-1 size-5 accent-cuivre" />
        <span>
          <span className="block">Commandes en ligne ouvertes</span>
          <span className="text-sm text-anthracite/70">Décochez quand c’est complet ou fini : la page invite alors à appeler.</span>
        </span>
      </label>

      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="mb-3 text-lg">Retrait</legend>
        {champ("retrait_du", "Premier jour", { type: "date", required: true, defaultValue: r.retraitDu })}
        {champ("retrait_au", "Dernier jour", { type: "date", required: true, defaultValue: r.retraitAu })}
        {champ("delai_jours", "Délai de préparation (jours)", { type: "number", min: 0, max: 14, required: true, defaultValue: r.delaiJours }, "2 = commande lundi, retrait mercredi au plus tôt.")}
      </fieldset>
      <p className="-mt-4 text-sm text-anthracite/70">
        Les jours de fermeture (mercredi, fermetures exceptionnelles réglées dans « Fermer un jour ») ne sont jamais proposés.
      </p>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-lg">Prix et stock</legend>
        {champ("prix_tradition", "Prix traditionnelle (€)", { type: "number", min: 1, max: 500, required: true, defaultValue: r.prixTradition })}
        {champ("prix_truffe", "Prix truffe (€)", { type: "number", min: 1, max: 500, required: true, defaultValue: r.prixTruffe })}
        {champ("stock_tradition", "Stock traditionnelle", { type: "number", min: 0, defaultValue: r.stockTradition ?? "", placeholder: "Sans limite" }, "Nombre total à vendre. Vide = sans limite.")}
        {champ("stock_truffe", "Stock truffe", { type: "number", min: 0, defaultValue: r.stockTruffe ?? "", placeholder: "Sans limite" }, "Nombre total à vendre. Vide = sans limite.")}
      </fieldset>

      {(etat.erreur || etat.info) && (
        <p role={etat.erreur ? "alert" : "status"} className={etat.erreur ? "text-alerte" : "text-ok"}>
          {etat.erreur ?? etat.info}
        </p>
      )}
      <button className="btn" disabled={enCours}>
        {enCours ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
