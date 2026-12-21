"use client";

import { useRef } from "react";
import type { Liaison, Salle, TablePlan } from "@/lib/plan";

export const PAS = 30; // pixels par unité du plan (à l'échelle 1)

export type EtatTable = "libre" | "occupee" | "selection" | "inactive";
export type Occupant = { libelle: string; detail?: string; etat: EtatTable };

const COULEURS: Record<EtatTable, { fond: string; trait: string; texte: string }> = {
  libre: { fond: "#ffffff", trait: "#c9b8a8", texte: "#22201d" },
  occupee: { fond: "#22201d", trait: "#22201d", texte: "#f0e3da" },
  selection: { fond: "#a85736", trait: "#7d3f26", texte: "#ffffff" },
  inactive: { fond: "#f3eee9", trait: "#ddd3c9", texte: "#b3a79b" },
};

/**
 * Dessin d'une salle. Lecture seule (vue du service) ou éditable : on fait
 * glisser une table pour la déplacer (aimantée au demi-pas), on la touche pour
 * la sélectionner.
 */
export function PlanSvg({
  salle,
  tables,
  liaisons = [],
  occupants,
  selection,
  onToucher,
  onDeplacer,
  className = "",
}: {
  salle: Salle;
  tables: TablePlan[];
  liaisons?: Liaison[];
  occupants?: Map<string, Occupant>;
  selection?: Set<string>;
  onToucher?: (t: TablePlan) => void;
  onDeplacer?: (t: TablePlan, x: number, y: number) => void;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const glisse = useRef<{ id: string; dx: number; dy: number; x0: number; y0: number; bouge: boolean; el: SVGGElement } | null>(null);
  const parId = new Map(tables.map((t) => [t.id, t]));

  const enUnites = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * salle.largeur, y: ((e.clientY - r.top) / r.height) * salle.hauteur };
  };
  const aimanter = (v: number, max: number) => Math.min(Math.max(0, Math.round(v * 2) / 2), max);

  const bas = (e: React.PointerEvent<SVGGElement>, t: TablePlan) => {
    if (!onDeplacer) return;
    const p = enUnites(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    glisse.current = { id: t.id, dx: p.x - t.x, dy: p.y - t.y, x0: t.x, y0: t.y, bouge: false, el: e.currentTarget };
  };
  const bouge = (e: React.PointerEvent<SVGGElement>, t: TablePlan) => {
    const g = glisse.current;
    if (!g || g.id !== t.id) return;
    const p = enUnites(e);
    const x = aimanter(p.x - g.dx, salle.largeur - t.largeur);
    const y = aimanter(p.y - g.dy, salle.hauteur - t.hauteur);
    if (x !== g.x0 || y !== g.y0) g.bouge = true;
    g.el.setAttribute("transform", `translate(${(x - t.x) * PAS} ${(y - t.y) * PAS})`);
    g.el.dataset.x = String(x);
    g.el.dataset.y = String(y);
  };
  const haut = (e: React.PointerEvent<SVGGElement>, t: TablePlan) => {
    const g = glisse.current;
    glisse.current = null;
    if (g && g.id === t.id && g.bouge) {
      const x = Number(g.el.dataset.x);
      const y = Number(g.el.dataset.y);
      g.el.removeAttribute("transform");
      onDeplacer?.(t, x, y);
    } else {
      onToucher?.(t);
    }
    void e;
  };

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${salle.largeur * PAS} ${salle.hauteur * PAS}`}
      className={`block h-auto w-full touch-none select-none bg-[#faf6f2] ${className}`}
      role="img"
      aria-label={`Plan : ${salle.nom}`}
    >
      <defs>
        <pattern id={`grille-${salle.id}`} width={PAS} height={PAS} patternUnits="userSpaceOnUse">
          <path d={`M ${PAS} 0 L 0 0 0 ${PAS}`} fill="none" stroke="#ece3da" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#grille-${salle.id})`} />
      <rect x="1" y="1" width={salle.largeur * PAS - 2} height={salle.hauteur * PAS - 2} fill="none" stroke="#d8cabd" strokeWidth="2" />

      {liaisons.map((l) => {
        const a = parId.get(l.table_a);
        const b = parId.get(l.table_b);
        if (!a || !b) return null;
        return (
          <line
            key={`${l.table_a}-${l.table_b}`}
            x1={(a.x + a.largeur / 2) * PAS}
            y1={(a.y + a.hauteur / 2) * PAS}
            x2={(b.x + b.largeur / 2) * PAS}
            y2={(b.y + b.hauteur / 2) * PAS}
            stroke="#a85736"
            strokeWidth="3"
            strokeDasharray="6 5"
            opacity="0.55"
          />
        );
      })}

      {tables.map((t) => {
        const occ = occupants?.get(t.id);
        const etat: EtatTable = selection?.has(t.id) ? "selection" : !t.active ? "inactive" : (occ?.etat ?? "libre");
        const c = COULEURS[etat];
        const w = t.largeur * PAS;
        const h = t.hauteur * PAS;
        const x = t.x * PAS;
        const y = t.y * PAS;
        const petit = Math.min(w, h) < 2.5 * PAS;
        const interactif = !!(onToucher || onDeplacer);
        return (
          <g
            key={t.id}
            onPointerDown={(e) => bas(e, t)}
            onPointerMove={(e) => bouge(e, t)}
            onPointerUp={(e) => haut(e, t)}
            className={interactif ? (onDeplacer ? "cursor-grab active:cursor-grabbing" : "cursor-pointer") : ""}
            role={interactif ? "button" : undefined}
            aria-label={`Table ${t.nom}, ${t.places} places${occ ? `, ${occ.libelle}` : ""}`}
          >
            {t.forme === "rond" ? (
              <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2 - 3} ry={h / 2 - 3} fill={c.fond} stroke={c.trait} strokeWidth="2" />
            ) : (
              <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} fill={c.fond} stroke={c.trait} strokeWidth="2" />
            )}
            <text x={x + w / 2} y={y + h / 2 - (occ ? 7 : 0)} textAnchor="middle" dominantBaseline="middle" fill={c.texte} fontSize={petit ? 12 : 14} fontWeight={600}>
              {t.nom}
              {!occ && <tspan fontWeight={400} opacity={0.7}>{` · ${t.places}`}</tspan>}
            </text>
            {occ && (
              <text x={x + w / 2} y={y + h / 2 + 9} textAnchor="middle" dominantBaseline="middle" fill={c.texte} fontSize={11}>
                {occ.libelle.length > (petit ? 7 : 14) ? `${occ.libelle.slice(0, petit ? 6 : 13)}…` : occ.libelle}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
