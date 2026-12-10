"use client";

import { useActionState, useState } from "react";
import { commander, type EtatCommande } from "./actions";

type Cle = "tradition" | "truffe";
type Props = {
  jours: string[];
  prix: Record<Cle, number>;
  stock: Record<Cle, number | null>;
};

const LIBELLES: Record<Cle, string> = { tradition: "Ballotine traditionnelle", truffe: "Ballotine à la truffe" };
const MAX = 10;

const jourCourt = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

export function FormulaireFoieGras({ jours, prix, stock }: Props) {
  const [etat, envoyer, enCours] = useActionState<EtatCommande, FormData>(commander, {});
  const [quantites, setQuantites] = useState<Record<Cle, number>>({ tradition: 0, truffe: 0 });
  const [retrait, setRetrait] = useState("");
  const [champs, setChamps] = useState({ nom: "", telephone: "", email: "", message: "" });

  const plafond = (c: Cle) => Math.min(MAX, stock[c] ?? MAX);
  const changer = (c: Cle, delta: number) => setQuantites((q) => ({ ...q, [c]: Math.max(0, Math.min(plafond(c), q[c] + delta)) }));
  const total = quantites.tradition * prix.tradition + quantites.truffe * prix.truffe;
  const erreurChamp = (k: string) => etat.champs?.[k];

  return (
    <form action={envoyer} className="mt-8 space-y-10" noValidate>
      <input type="text" name="site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <input type="hidden" name="nb_tradition" value={quantites.tradition} />
      <input type="hidden" name="nb_truffe" value={quantites.truffe} />
      <input type="hidden" name="retrait" value={retrait} />

      <fieldset>
        <legend className="mb-4 text-lg">Vos ballotines (300 g chacune)</legend>
        <div className="divide-y divide-trait bg-papier">
          {(["tradition", "truffe"] as const).map((c) => {
            const epuise = plafond(c) === 0;
            return (
              <div key={c} className="flex items-center gap-4 px-4 py-4 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="text-lg leading-tight">{LIBELLES[c]}</p>
                  <p className="text-sm text-anthracite/65">{epuise ? "Épuisée" : `${prix[c]} € la ballotine`}</p>
                </div>
                <div className="flex items-center" role="group" aria-label={`Quantité, ${LIBELLES[c]}`}>
                  <button
                    type="button"
                    onClick={() => changer(c, -1)}
                    disabled={quantites[c] === 0}
                    className="grid size-11 place-items-center border border-trait text-xl disabled:opacity-35"
                    aria-label={`Une ${LIBELLES[c].toLowerCase()} de moins`}
                  >
                    −
                  </button>
                  <output className="w-12 text-center text-xl tabular-nums" aria-live="polite">
                    {quantites[c]}
                  </output>
                  <button
                    type="button"
                    onClick={() => changer(c, 1)}
                    disabled={quantites[c] >= plafond(c)}
                    className="grid size-11 place-items-center border border-cuivre bg-cuivre text-xl text-creme disabled:opacity-35"
                    aria-label={`Une ${LIBELLES[c].toLowerCase()} de plus`}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {erreurChamp("quantites") && <p className="mt-2 text-sm text-alerte">{erreurChamp("quantites")}</p>}
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-lg">Jour de retrait au restaurant</legend>
        <p className="mb-4 text-sm text-anthracite/70">Aux heures d’ouverture du restaurant. Le règlement se fait sur place.</p>
        <div className="flex flex-wrap gap-2">
          {jours.map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => setRetrait(j)}
              aria-pressed={retrait === j}
              className={`min-h-11 border px-3.5 py-2 text-sm capitalize transition-colors ${
                retrait === j ? "border-cuivre bg-cuivre text-creme" : "border-trait bg-papier hover:border-cuivre"
              }`}
            >
              {jourCourt(j)}
            </button>
          ))}
        </div>
        {erreurChamp("retrait") && <p className="mt-2 text-sm text-alerte">{erreurChamp("retrait")}</p>}
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg">Vos coordonnées</legend>
        {(
          [
            ["nom", "Nom", "text", "name"],
            ["telephone", "Téléphone", "tel", "tel"],
            ["email", "E-mail (pour la confirmation)", "email", "email"],
          ] as const
        ).map(([k, libelle, type, auto]) => (
          <div key={k} className={k === "email" ? "sm:col-span-2" : ""}>
            <label htmlFor={`fg-${k}`} className="mb-1.5 block text-sm">
              {libelle}
            </label>
            <input
              id={`fg-${k}`}
              name={k}
              type={type}
              autoComplete={auto}
              required
              value={champs[k]}
              onChange={(e) => setChamps((v) => ({ ...v, [k]: e.target.value }))}
              aria-invalid={!!erreurChamp(k)}
              className="champ"
            />
            {erreurChamp(k) && <p className="mt-1 text-sm text-alerte">{erreurChamp(k)}</p>}
          </div>
        ))}
        <div className="sm:col-span-2">
          <label htmlFor="fg-message" className="mb-1.5 block text-sm">
            Un mot pour Tony <span className="text-anthracite/60">(facultatif)</span>
          </label>
          <textarea
            id="fg-message"
            name="message"
            rows={3}
            maxLength={400}
            value={champs.message}
            onChange={(e) => setChamps((v) => ({ ...v, message: e.target.value }))}
            className="champ"
          />
        </div>
      </fieldset>

      <div className="border-t border-trait pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-lg">Total à régler au retrait</span>
          <span className="titre text-4xl tabular-nums">{total} €</span>
        </div>
        {etat.erreur && (
          <p role="alert" className="mt-4 border-l-2 border-alerte bg-papier px-4 py-3 text-alerte">
            {etat.erreur}
          </p>
        )}
        <button className="btn mt-6 w-full sm:w-auto" disabled={enCours}>
          {enCours ? "Envoi…" : "Réserver mes ballotines"}
        </button>
        <p className="mt-3 text-sm text-anthracite/65">Aucun paiement en ligne : vous réglez au restaurant, au moment du retrait.</p>
      </div>
    </form>
  );
}
