"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { eurosVersCentimes, formaterEuros } from "@/lib/montant";

type Raccourci = { libelle: string; euros: number };

type Props = {
  minEuros: number;
  maxEuros: number;
  raccourcis: Raccourci[];
  dureeValiditeMois: number;
  aujourdhui: string;
};

type Erreurs = Partial<Record<string, string>>;

const enSaisie = (euros: number) => (Number.isInteger(euros) ? String(euros) : euros.toFixed(2).replace(".", ","));

export function FormulaireOffrir({ minEuros, maxEuros, raccourcis, dureeValiditeMois, aujourdhui }: Props) {
  const [montant, setMontant] = useState("");
  const [acheteurNom, setAcheteurNom] = useState("");
  const [acheteurEmail, setAcheteurEmail] = useState("");
  const [beneficiaireNom, setBeneficiaireNom] = useState("");
  const [message, setMessage] = useState("");
  const [envoyerA, setEnvoyerA] = useState<"acheteur" | "beneficiaire">("acheteur");
  const [beneficiaireEmail, setBeneficiaireEmail] = useState("");
  const [dateEnvoi, setDateEnvoi] = useState(aujourdhui);
  const [conditions, setConditions] = useState(false);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoi, setEnvoi] = useState(false);

  const centimes = useMemo(() => eurosVersCentimes(montant), [montant]);
  const montantValide = centimes !== null && centimes >= minEuros * 100 && centimes <= maxEuros * 100;

  async function payer(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreurs({});

    if (!montantValide) {
      setErreurs({ montant: `Choisissez un montant entre ${minEuros} € et ${maxEuros} €.` });
      document.getElementById("montant")?.focus();
      return;
    }

    setEnvoi(true);
    try {
      const reponse = await fetch("/api/offrir/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          montant,
          acheteurNom,
          acheteurEmail,
          beneficiaireNom,
          message,
          envoyerA,
          beneficiaireEmail: envoyerA === "beneficiaire" ? beneficiaireEmail : null,
          dateEnvoi: envoyerA === "beneficiaire" ? dateEnvoi : null,
          conditions,
        }),
      });
      const donnees = await reponse.json();
      if (!reponse.ok || !donnees.url) {
        setErreurs({ ...(donnees.champs ?? {}), formulaire: donnees.erreur ?? "Une erreur est survenue." });
        setEnvoi(false);
        return;
      }
      window.location.href = donnees.url;
    } catch {
      setErreurs({ formulaire: "Connexion impossible. Vérifiez votre réseau et réessayez." });
      setEnvoi(false);
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      {/* Aperçu : la carte se remplit au fil de la saisie */}
      <div className="lg:sticky lg:top-8 lg:self-start">
        <div className="@container relative mx-auto aspect-[1580/995] w-full max-w-xl overflow-hidden shadow-[0_30px_60px_-30px_rgba(23,21,18,0.7)]" aria-hidden="true">
          <Image src="/images/carte-cadeau.jpg" alt="" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          {/* Zone vide à droite du visuel : montant, bénéficiaire, offrant. */}
          <div className="absolute inset-y-[18%] left-[52%] right-[5%] flex flex-col items-center justify-center text-center text-creme">
            <p className="titre text-[9cqw] leading-none tabular-nums">{montantValide ? formaterEuros(centimes!) : "— €"}</p>
            <p className="titre mt-[4%] min-h-[1.3em] text-[4.2cqw] italic text-creme">{beneficiaireNom ? `Pour ${beneficiaireNom}` : " "}</p>
            <p className="titre min-h-[1.2em] text-[3.3cqw] italic text-or">{acheteurNom ? `de la part de ${acheteurNom}` : " "}</p>
          </div>
        </div>
        {message && <p className="titre mx-auto mt-6 max-w-xl text-center text-xl italic text-anthracite/85">« {message} »</p>}
        <p className="mx-auto mt-4 max-w-xl text-center text-xs text-anthracite/60">Valable {dureeValiditeMois} mois · code personnel envoyé par e-mail</p>
      </div>

      <form onSubmit={payer} noValidate className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-3">
          <legend className="surtitre mb-3 text-cuivre-fonce">Le montant</legend>
          {raccourcis.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {raccourcis.map((r) => {
                const actif = centimes === Math.round(r.euros * 100);
                return (
                  <button
                    key={r.libelle}
                    type="button"
                    onClick={() => setMontant(enSaisie(r.euros))}
                    aria-pressed={actif}
                    className={`min-h-11 border px-4 py-2 text-left text-sm transition-colors ${
                      actif ? "border-cuivre bg-cuivre text-creme" : "border-trait hover:border-cuivre"
                    }`}
                  >
                    {r.libelle}
                    <span className="ml-2 tabular-nums opacity-80">{formaterEuros(Math.round(r.euros * 100))}</span>
                  </button>
                );
              })}
            </div>
          )}
          <label htmlFor="montant" className="text-sm">
            Ou le montant de votre choix, de {minEuros} € à {maxEuros} €
          </label>
          <div className="relative max-w-xs">
            <input
              id="montant"
              inputMode="decimal"
              autoComplete="off"
              placeholder="100"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              aria-invalid={!!erreurs.montant}
              aria-describedby={erreurs.montant ? "erreur-montant" : undefined}
              className="champ pr-10 text-2xl tabular-nums"
            />
            <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xl text-anthracite/60">€</span>
          </div>
          <p className="text-sm text-anthracite/70">Les menus s’entendent hors boissons.</p>
          {erreurs.montant && <p id="erreur-montant" className="text-sm text-alerte">{erreurs.montant}</p>}
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="surtitre mb-3 text-cuivre-fonce">La carte</legend>
          <Champ id="acheteurNom" libelle="De la part de" erreur={erreurs.acheteurNom}>
            <input id="acheteurNom" autoComplete="name" value={acheteurNom} onChange={(e) => setAcheteurNom(e.target.value)} maxLength={80} className="champ" />
          </Champ>
          <Champ id="beneficiaireNom" libelle={envoyerA === "beneficiaire" ? "Pour" : "Pour (facultatif)"} erreur={erreurs.beneficiaireNom}>
            <input id="beneficiaireNom" value={beneficiaireNom} onChange={(e) => setBeneficiaireNom(e.target.value)} maxLength={80} className="champ" />
          </Champ>
          <div className="sm:col-span-2">
            <Champ id="message" libelle="Un mot (facultatif)" erreur={erreurs.message}>
              <textarea id="message" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={200} className="champ resize-none" />
            </Champ>
            <p className="mt-1 text-right text-xs text-anthracite/60">{message.length} / 200</p>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="surtitre mb-3 text-cuivre-fonce">L’envoi</legend>
          <Choix nom="envoyerA" valeur="acheteur" actuel={envoyerA} onChange={setEnvoyerA}
            titre="Je la reçois et je l’offre moi-même" detail="La carte arrive dans votre boîte, prête à imprimer ou à transférer." />
          <Choix nom="envoyerA" valeur="beneficiaire" actuel={envoyerA} onChange={setEnvoyerA}
            titre="Elle part directement à la personne" detail="Le jour de votre choix, dans la matinée. Vous en recevez une copie." />

          {envoyerA === "beneficiaire" && (
            <div className="grid gap-4 border-l-2 border-cuivre-pale pl-4 sm:grid-cols-2">
              <Champ id="beneficiaireEmail" libelle="Son adresse e-mail" erreur={erreurs.beneficiaireEmail}>
                <input id="beneficiaireEmail" type="email" autoComplete="off" value={beneficiaireEmail} onChange={(e) => setBeneficiaireEmail(e.target.value)} className="champ" />
              </Champ>
              <Champ id="dateEnvoi" libelle="Date d’envoi" erreur={erreurs.dateEnvoi}>
                <input id="dateEnvoi" type="date" min={aujourdhui} value={dateEnvoi} onChange={(e) => setDateEnvoi(e.target.value)} className="champ" />
              </Champ>
            </div>
          )}

          <Champ id="acheteurEmail" libelle="Votre adresse e-mail" erreur={erreurs.acheteurEmail}>
            <input id="acheteurEmail" type="email" autoComplete="email" value={acheteurEmail} onChange={(e) => setAcheteurEmail(e.target.value)} className="champ max-w-md" />
          </Champ>
        </fieldset>

        <div className="flex flex-col gap-4 border-t border-trait pt-6">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={conditions} onChange={(e) => setConditions(e.target.checked)} className="mt-1 size-4 accent-[#a85736]" />
            <span>
              J’accepte les{" "}
              <Link href="/conditions-cartes-cadeaux" target="_blank" className="text-cuivre-fonce underline underline-offset-2">
                conditions de vente des cartes cadeaux
              </Link>
              {" "}: valable {dureeValiditeMois} mois, utilisable en une seule fois, ni rendu de monnaie ni remboursement.
            </span>
          </label>
          {erreurs.conditions && <p className="text-sm text-alerte">{erreurs.conditions}</p>}

          {erreurs.formulaire && (
            <p role="alert" className="border-l-2 border-alerte bg-[#fbeeec] px-4 py-3 text-sm">
              {erreurs.formulaire}
            </p>
          )}

          <button type="submit" disabled={envoi} className="btn w-full sm:w-auto sm:self-start">
            {envoi ? "Ouverture du paiement…" : montantValide ? `Payer ${formaterEuros(centimes!)}` : "Payer"}
          </button>
          <p className="text-xs text-anthracite/65">
            Paiement sécurisé par Stripe : carte bancaire, Apple Pay ou Google Pay. Vos coordonnées bancaires ne passent jamais par notre site.
          </p>
        </div>
      </form>
    </div>
  );
}

function Champ({ id, libelle, erreur, children }: { id: string; libelle: string; erreur?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm">
        {libelle}
      </label>
      {children}
      {erreur && <p className="text-sm text-alerte">{erreur}</p>}
    </div>
  );
}

function Choix<T extends string>({ nom, valeur, actuel, onChange, titre, detail }: {
  nom: string; valeur: T; actuel: T; onChange: (v: T) => void; titre: string; detail: string;
}) {
  const actif = valeur === actuel;
  return (
    <label className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${actif ? "border-cuivre bg-creme-fonce" : "border-trait hover:border-cuivre/60"}`}>
      <input type="radio" name={nom} value={valeur} checked={actif} onChange={() => onChange(valeur)} className="mt-1 accent-[#a85736]" />
      <span>
        <span className="block">{titre}</span>
        <span className="block text-sm text-anthracite/70">{detail}</span>
      </span>
    </label>
  );
}
