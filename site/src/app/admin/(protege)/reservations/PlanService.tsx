"use client";

import { useState } from "react";
import type { Liaison, Salle, TablePlan } from "@/lib/plan";
import { PlanSvg, type Occupant } from "./PlanSvg";

/** Plan d'un service : qui est assis où. Les tables prises sont en foncé, avec le nom du client. */
export function PlanService({
  salles,
  tables,
  liaisons,
  occupants,
}: {
  salles: Salle[];
  tables: TablePlan[];
  liaisons: Liaison[];
  occupants: Record<string, { libelle: string }>;
}) {
  const avecTables = salles.filter((s) => tables.some((t) => t.salle_id === s.id));
  const [salleId, setSalleId] = useState(avecTables[0]?.id);
  const salle = avecTables.find((s) => s.id === salleId);
  if (!salle) return null;
  const ici = tables.filter((t) => t.salle_id === salle.id);
  const occ = new Map<string, Occupant>(Object.entries(occupants).map(([id, o]) => [id, { libelle: o.libelle, etat: "occupee" }]));
  const libres = (s: Salle) => tables.filter((t) => t.salle_id === s.id && t.active && !occupants[t.id]).length;

  return (
    <div className="border-t border-trait px-3 py-3">
      <div className="mb-2 flex flex-wrap gap-1" role="tablist">
        {avecTables.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={s.id === salle.id}
            onClick={() => setSalleId(s.id)}
            className={`min-h-9 px-3 text-sm ${s.id === salle.id ? "bg-nuit text-white" : "bg-creme-fonce hover:bg-cuivre-pale"}`}
          >
            {s.nom} <span className="opacity-60">· {libres(s)} libre{libres(s) > 1 ? "s" : ""}</span>
          </button>
        ))}
      </div>
      <PlanSvg
        salle={salle}
        tables={ici}
        liaisons={liaisons.filter((l) => ici.some((t) => t.id === l.table_a) && ici.some((t) => t.id === l.table_b))}
        occupants={occ}
      />
    </div>
  );
}
