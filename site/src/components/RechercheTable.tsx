"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

/**
 * Barre de réservation rapide posée sur la grande photo de l'accueil (modèle
 * OpenTable) : trois choix, puis la page de réservation s'ouvre déjà remplie.
 */
export function RechercheTable({ aujourdhui }: { aujourdhui: string }) {
  const router = useRouter();
  const [couverts, setCouverts] = useState("2");
  const [jour, setJour] = useState(aujourdhui);
  const [service, setService] = useState<"midi" | "soir">("soir");

  const jours = useMemo(
    () =>
      Array.from({ length: 21 }, (_, i) => {
        const d = new Date(`${aujourdhui}T12:00:00Z`);
        d.setUTCDate(d.getUTCDate() + i);
        const iso = d.toISOString().slice(0, 10);
        const libelle =
          i === 0
            ? "Aujourd’hui"
            : i === 1
              ? "Demain"
              : new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(d);
        return { iso, libelle: libelle.charAt(0).toUpperCase() + libelle.slice(1) };
      }),
    [aujourdhui],
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/reserver?couverts=${couverts}&jour=${jour}&service=${service}`);
      }}
      className="grid grid-flow-row-dense grid-cols-2 gap-px overflow-hidden bg-creme/20 text-nuit shadow-2xl sm:grid-cols-[1fr_1.6fr_1fr_auto]"
      aria-label="Réserver une table"
    >
      <Choix id="r-couverts" libelle="Personnes">
        <select id="r-couverts" value={couverts} onChange={(e) => setCouverts(e.target.value)} className="w-full bg-transparent text-base outline-none">
          {Array.from({ length: 8 }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1} {i ? "personnes" : "personne"}
            </option>
          ))}
        </select>
      </Choix>
      <Choix id="r-jour" libelle="Jour" large>
        <select id="r-jour" value={jour} onChange={(e) => setJour(e.target.value)} className="w-full bg-transparent text-base outline-none">
          {jours.map((j) => (
            <option key={j.iso} value={j.iso}>
              {j.libelle}
            </option>
          ))}
        </select>
      </Choix>
      <Choix id="r-service" libelle="Service">
        <select id="r-service" value={service} onChange={(e) => setService(e.target.value as "midi" | "soir")} className="w-full bg-transparent text-base outline-none">
          <option value="midi">Déjeuner</option>
          <option value="soir">Dîner</option>
        </select>
      </Choix>
      <button className="btn col-span-2 h-full !min-h-14 sm:col-span-1">Voir les tables</button>
    </form>
  );
}

function Choix({ id, libelle, large, children }: { id: string; libelle: string; large?: boolean; children: React.ReactNode }) {
  return (
    <div className={`bg-papier px-4 py-2.5 ${large ? "col-span-2 sm:col-span-1" : ""}`}>
      <label htmlFor={id} className="block text-[0.65rem] uppercase tracking-[0.18em] text-anthracite/60">
        {libelle}
      </label>
      {children}
    </div>
  );
}
