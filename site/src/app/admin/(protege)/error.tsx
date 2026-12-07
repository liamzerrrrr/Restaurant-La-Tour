"use client";

import { useEffect } from "react";

/**
 * Filet de sécurité de l'admin. Cas le plus fréquent : le site a été mis à jour
 * pendant que la page était ouverte, l'ancien formulaire ne trouve plus son
 * action. Recharger la page suffit.
 */
export default function ErreurAdmin({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const miseAJour = /Server Action|deployment|Failed to fetch|ChunkLoadError|Loading chunk/i.test(error.message);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl bg-white p-8 text-center">
      <h1 className="text-2xl">{miseAJour ? "Le site vient d’être mis à jour" : "Un souci est survenu"}</h1>
      <p className="mt-4 text-anthracite/80">
        {miseAJour
          ? "Votre page datait d’avant la mise à jour. Rechargez-la, puis recommencez : rien n’a été perdu côté base."
          : "Rechargez la page et réessayez. Si le problème revient, notez ce que vous faisiez."}
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button type="button" onClick={() => window.location.reload()} className="btn">
          Recharger la page
        </button>
        <button type="button" onClick={reset} className="btn btn-clair">
          Réessayer
        </button>
      </div>
    </div>
  );
}
