"use client";

import { useState, useTransition } from "react";
import { annulerReservation } from "../../reserver/actions";

export function BoutonAnnuler({ jeton }: { jeton: string }) {
  const [confirmer, setConfirmer] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();

  if (!confirmer) {
    return (
      <button type="button" onClick={() => setConfirmer(true)} className="text-sm text-alerte underline underline-offset-4">
        Annuler ma réservation
      </button>
    );
  }
  return (
    <div className="w-full border border-alerte/30 bg-papier p-5">
      <p>Annuler cette réservation ? La table sera proposée à d’autres convives.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={enCours}
          onClick={() =>
            demarrer(async () => {
              const r = await annulerReservation(jeton);
              if (r?.erreur) setErreur(r.erreur);
            })
          }
          className="btn bg-alerte hover:!bg-[#7f2821]"
        >
          {enCours ? "Annulation…" : "Oui, annuler"}
        </button>
        <button type="button" onClick={() => setConfirmer(false)} className="btn btn-contour">
          Non, je garde ma table
        </button>
      </div>
      {erreur && (
        <p role="alert" className="mt-3 text-sm text-alerte">
          {erreur}
        </p>
      )}
    </div>
  );
}
