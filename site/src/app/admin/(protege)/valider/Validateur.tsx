"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Scanneur } from "./Scanneur";
import { chercherBon, encaisserBon } from "../actions";
import { dateHeure, LIBELLE_CANAL, type Fiche } from "@/lib/fiche";
import { formaterEuros } from "@/lib/montant";
import { dateLongue } from "@/lib/dates";

type Etape =
  | { quoi: "saisie" }
  | { quoi: "introuvable"; saisie: string }
  | { quoi: "fiche"; fiche: Fiche; confirmer: boolean }
  | { quoi: "encaisse"; fiche: Fiche };

/** Met en forme au fil de la frappe : « lt7kq2m9xa » devient « LT-7KQ2-M9XA ». */
function formater(saisie: string): string {
  const brut = saisie.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!brut.startsWith("LT")) return saisie.toUpperCase().slice(0, 40); // bon papier : on laisse tel quel
  const reste = brut.slice(2, 10);
  return ["LT", reste.slice(0, 4), reste.slice(4, 8)].filter(Boolean).join("-");
}

export function Validateur({ codeInitial, estGerant }: { codeInitial: string; estGerant: boolean }) {
  const [saisie, setSaisie] = useState(formater(codeInitial));
  const [etape, setEtape] = useState<Etape>({ quoi: "saisie" });
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const champ = useRef<HTMLInputElement>(null);
  const dejaLance = useRef(false);
  const [scan, setScan] = useState(false);

  const chercher = (texte: string) => {
    setErreur(null);
    demarrer(async () => {
      const r = await chercherBon(texte);
      if (!r.ok) return setErreur(r.erreur);
      setEtape(r.donnees ? { quoi: "fiche", fiche: r.donnees, confirmer: false } : { quoi: "introuvable", saisie: texte });
    });
  };

  // QR code lu par la caméra dans la page : on remplit le champ et on vérifie aussitôt.
  const chercherRef = useRef(chercher);
  chercherRef.current = chercher;
  const codeScanne = useCallback((code: string) => {
    setScan(false);
    setSaisie(formater(code));
    setEtape({ quoi: "saisie" });
    chercherRef.current(code);
  }, []);
  const fermerScan = useCallback(() => setScan(false), []);

  // Arrivée par le QR code : la recherche part toute seule.
  useEffect(() => {
    if (codeInitial && !dejaLance.current) {
      dejaLance.current = true;
      chercher(codeInitial);
    }
  }, [codeInitial]);

  const encaisser = (fiche: Fiche) => {
    setErreur(null);
    demarrer(async () => {
      const r = await encaisserBon(fiche.id);
      if (!r.ok) {
        setErreur(r.erreur);
        // Le bon a pu être utilisé entre-temps sur un autre appareil : on relit.
        const relu = await chercherBon(fiche.code);
        if (relu.ok && relu.donnees) setEtape({ quoi: "fiche", fiche: relu.donnees, confirmer: false });
        return;
      }
      setEtape({ quoi: "encaisse", fiche: r.donnees });
    });
  };

  const recommencer = () => {
    setSaisie("");
    setErreur(null);
    setEtape({ quoi: "saisie" });
    window.history.replaceState(null, "", "/admin/valider");
    setTimeout(() => champ.current?.focus(), 0);
  };

  if (etape.quoi === "encaisse") {
    const f = etape.fiche;
    return (
      <section aria-live="polite" className="mt-8 border-t-4 border-ok bg-white p-6 text-center sm:p-10">
        <p className="mx-auto flex size-14 items-center justify-center rounded-full bg-ok text-3xl text-white" aria-hidden>
          ✓
        </p>
        <h2 className="mt-4 text-2xl">Carte encaissée</h2>
        <p className="mt-6 text-sm uppercase tracking-[0.2em] text-anthracite/70">À déduire de l’addition</p>
        <p className="mt-1 text-5xl text-ok">{formaterEuros(f.montant_centimes)}</p>
        <p className="mt-6 text-sm text-anthracite/80">
          Code {f.code} · encaissée le {f.utilise_le ? dateHeure(f.utilise_le) : "à l’instant"}
          {f.utilise_par ? ` par ${f.utilise_par}` : ""}
        </p>
        <p className="mx-auto mt-4 max-w-sm text-sm text-anthracite/70">
          Si l’addition est inférieure, la différence n’est pas rendue. Si elle est supérieure, le complément se règle normalement.
        </p>
        <button onClick={recommencer} className="btn mt-8">
          Valider une autre carte
        </button>
      </section>
    );
  }

  return (
    <>
      {scan && <Scanneur onCode={codeScanne} onFermer={fermerScan} />}
      <button type="button" onClick={() => setScan(true)} className="btn mt-8 flex w-full items-center justify-center gap-3 !min-h-16 text-base">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10" />
        </svg>
        Scanner le QR code
      </button>
      <p className="mt-6 text-center text-xs uppercase tracking-[0.2em] text-anthracite/60">ou saisir le code</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          chercher(saisie);
        }}
        className="mt-3 flex flex-col gap-3 sm:flex-row"
      >
        <label htmlFor="code" className="sr-only">
          Code de la carte
        </label>
        <input
          ref={champ}
          id="code"
          value={saisie}
          onChange={(e) => {
            setSaisie(formater(e.target.value));
            if (etape.quoi !== "saisie") setEtape({ quoi: "saisie" });
          }}
          placeholder="LT-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          inputMode="text"
          
          className="champ min-h-16 flex-1 text-center font-mono text-2xl tracking-[0.15em] sm:text-left"
        />
        <button type="submit" className="btn btn-clair min-h-16" disabled={enCours || saisie.trim().length < 4}>
          {enCours && etape.quoi === "saisie" ? "Recherche…" : "Vérifier"}
        </button>
      </form>

      {erreur && (
        <p role="alert" className="mt-4 border-l-2 border-alerte bg-white px-4 py-3 text-alerte">
          {erreur}
        </p>
      )}

      {etape.quoi === "introuvable" && (
        <section role="alert" className="mt-6 border-t-4 border-alerte bg-white p-6">
          <h2 className="text-xl">Aucune carte ne correspond</h2>
          <p className="mt-2 text-sm">
            Vérifiez la saisie de « {etape.saisie} ». Les codes n’utilisent jamais 0, O, 1, I ni L. Pour un ancien bon papier, saisissez son
            numéro tel qu’il est imprimé.
          </p>
        </section>
      )}

      {etape.quoi === "fiche" && (
        <FicheBon
          fiche={etape.fiche}
          confirmer={etape.confirmer}
          enCours={enCours}
          estGerant={estGerant}
          onDemander={() => setEtape({ ...etape, confirmer: true })}
          onAnnulerDemande={() => setEtape({ ...etape, confirmer: false })}
          onEncaisser={() => encaisser(etape.fiche)}
        />
      )}
    </>
  );
}

function FicheBon(p: {
  fiche: Fiche;
  confirmer: boolean;
  enCours: boolean;
  estGerant: boolean;
  onDemander: () => void;
  onAnnulerDemande: () => void;
  onEncaisser: () => void;
}) {
  const f = p.fiche;
  const valable = f.statut === "actif";
  const couleur = valable ? "border-ok" : f.statut === "expire" ? "border-cuivre" : "border-alerte";

  return (
    <section aria-live="polite" className={`mt-6 border-t-4 bg-white p-6 sm:p-8 ${couleur}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className={`surtitre ${valable ? "text-ok" : f.statut === "expire" ? "text-cuivre-fonce" : "text-alerte"}`}>
            {valable && "Carte valable"}
            {f.statut === "utilise" && "Déjà utilisée"}
            {f.statut === "annule" && "Carte annulée"}
            {f.statut === "expire" && "Carte expirée"}
          </p>
          <p className="mt-1 text-5xl">{formaterEuros(f.montant_centimes)}</p>
        </div>
        <p className="text-right font-mono text-sm text-anthracite/70">
          {f.code}
          {f.reference_papier && (
            <>
              <br />
              papier n° {f.reference_papier}
            </>
          )}
        </p>
      </div>

      <dl className="mt-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {f.beneficiaire_nom && <Ligne terme="Pour" valeur={f.beneficiaire_nom} />}
        {f.acheteur_nom && <Ligne terme="De la part de" valeur={f.acheteur_nom} />}
        <Ligne terme="Valable jusqu’au" valeur={dateLongue(f.expire_le)} />
        <Ligne terme="Origine" valeur={`${LIBELLE_CANAL[f.canal]}, le ${dateHeure(f.achete_le).split(" à ")[0]}`} />
      </dl>

      {f.message && <blockquote className="mt-5 border-l-2 border-cuivre-pale pl-4 text-sm italic">« {f.message} »</blockquote>}

      {f.statut === "utilise" && f.utilise_le && (
        <p className="mt-6 bg-creme p-4 text-alerte">
          Utilisée le {dateHeure(f.utilise_le)}
          {f.utilise_par ? ` par ${f.utilise_par}` : ""}. Elle ne peut pas servir une seconde fois.
        </p>
      )}
      {f.statut === "annule" && (
        <p className="mt-6 bg-creme p-4 text-alerte">
          Annulée{f.annule_le ? ` le ${dateHeure(f.annule_le).split(" à ")[0]}` : ""}
          {f.motif_annulation ? ` : ${f.motif_annulation}` : ""}.
        </p>
      )}
      {f.statut === "expire" && (
        <p className="mt-6 bg-creme p-4">
          Date dépassée depuis le {dateLongue(f.expire_le)}.{" "}
          {p.estGerant ? (
            <Link href={`/admin/bons/${f.id}`} className="text-cuivre-fonce underline underline-offset-2">
              Prolonger la validité
            </Link>
          ) : (
            "Un gérant peut décider de la prolonger."
          )}
        </p>
      )}

      {valable &&
        (p.confirmer ? (
          <div className="mt-8 border border-ok/30 bg-ok/5 p-4">
            <p className="font-medium">Encaisser {formaterEuros(f.montant_centimes)} ? La carte ne pourra plus resservir.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={p.onEncaisser} disabled={p.enCours} className="btn bg-ok hover:!bg-[#2f5238]">
                {p.enCours ? "Encaissement…" : "Oui, encaisser"}
              </button>
              <button onClick={p.onAnnulerDemande} disabled={p.enCours} className="btn btn-contour">
                Non, revenir
              </button>
            </div>
          </div>
        ) : (
          <button onClick={p.onDemander} className="btn mt-8 w-full bg-ok hover:!bg-[#2f5238] sm:w-auto">
            Encaisser {formaterEuros(f.montant_centimes)}
          </button>
        ))}

      <p className="mt-6 text-right text-sm">
        <Link href={`/admin/bons/${f.id}`} className="text-cuivre-fonce underline underline-offset-2">
          Voir la fiche complète
        </Link>
      </p>
    </section>
  );
}

function Ligne({ terme, valeur }: { terme: string; valeur: string }) {
  return (
    <div>
      <dt className="text-anthracite/60">{terme}</dt>
      <dd className="mt-0.5 text-base">{valeur}</dd>
    </div>
  );
}
