"use client";

import { useEffect, useState, useTransition } from "react";
import type { Liaison, Salle, TablePlan } from "@/lib/plan";
import { PlanSvg } from "../PlanSvg";
import { ajouterTable, basculerLiaison, deplacerTable, enregistrerSalle, enregistrerTable, supprimerTable } from "./actions";

export function EditeurPlan({
  salles: sallesInit,
  tables: tablesInit,
  liaisons: liaisonsInit,
  salleInitiale,
}: {
  salles: Salle[];
  tables: TablePlan[];
  liaisons: Liaison[];
  salleInitiale: string;
}) {
  const [salles, setSalles] = useState(sallesInit);
  const [tables, setTables] = useState(tablesInit);
  const [liaisons, setLiaisons] = useState(liaisonsInit);
  const [salleId, setSalleId] = useState(salleInitiale);
  const [choisie, setChoisie] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();

  const salle = salles.find((s) => s.id === salleId)!;
  const ici = tables.filter((t) => t.salle_id === salleId);
  const idsIci = new Set(ici.map((t) => t.id));
  const liaisonsIci = liaisons.filter((l) => idsIci.has(l.table_a) && idsIci.has(l.table_b));
  const table = ici.find((t) => t.id === choisie) ?? null;
  const placesActives = ici.filter((t) => t.active).reduce((n, t) => n + t.places, 0);

  const agir = (f: () => Promise<{ erreur?: string }>) =>
    demarrer(async () => {
      const r = await f();
      setErreur(r.erreur ?? null);
    });

  const deplacer = (t: TablePlan, x: number, y: number) => {
    setTables((ts) => ts.map((u) => (u.id === t.id ? { ...u, x, y } : u)));
    agir(() => deplacerTable(t.id, x, y));
  };

  const changerSalle = (champs: Partial<Salle>) => {
    const s = { ...salle, ...champs };
    setSalles((ss) => ss.map((u) => (u.id === s.id ? s : u)));
    agir(() => enregistrerSalle(s.id, { nom: s.nom, active: s.active, reservable_en_ligne: s.reservable_en_ligne, largeur: s.largeur, hauteur: s.hauteur }));
  };

  const ajouter = (places: number) =>
    demarrer(async () => {
      const r = await ajouterTable(salleId, places);
      setErreur(r.erreur ?? null);
      if (r.table) {
        setTables((ts) => [...ts, r.table!]);
        setChoisie(r.table.id);
      }
    });

  const relie = (a: string, b: string) => liaisons.some((l) => (l.table_a === a && l.table_b === b) || (l.table_a === b && l.table_b === a));
  const basculer = (a: string, b: string) => {
    const relier = !relie(a, b);
    const [x, y] = a < b ? [a, b] : [b, a];
    setLiaisons((ls) => (relier ? [...ls, { table_a: x, table_b: y }] : ls.filter((l) => !(l.table_a === x && l.table_b === y))));
    agir(() => basculerLiaison(a, b, relier));
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-x-1 border-b border-trait" role="tablist" aria-label="Salles">
        {salles.map((s) => {
          const places = tables.filter((t) => t.salle_id === s.id && t.active).reduce((n, t) => n + t.places, 0);
          return (
            <button
              key={s.id}
              role="tab"
              aria-selected={s.id === salleId}
              onClick={() => {
                setSalleId(s.id);
                setChoisie(null);
              }}
              className={`-mb-px border-b-2 px-4 py-3 text-[0.95rem] ${s.id === salleId ? "border-cuivre text-nuit" : "border-transparent text-anthracite/60 hover:text-nuit"}`}
            >
              {s.nom} <span className="text-sm text-anthracite/50">· {places} pl.</span>
              {!s.active && <span className="ml-1 text-xs text-alerte">fermée</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-anthracite/70">Ajouter une table de</span>
            {[2, 4, 6, 8].map((p) => (
              <button key={p} onClick={() => ajouter(p)} disabled={enCours} className="min-h-10 border border-trait bg-white px-3.5 hover:border-cuivre">
                + {p}
              </button>
            ))}
            <span className="ml-auto text-anthracite/70">
              {ici.filter((t) => t.active).length} tables · <strong className="font-normal text-nuit">{placesActives} places</strong>
            </span>
          </div>
          <div className="border border-trait bg-white p-2">
            <div>
              <PlanSvg
                salle={salle}
                tables={ici}
                liaisons={liaisonsIci}
                selection={choisie ? new Set([choisie]) : undefined}
                onToucher={(t) => setChoisie(t.id === choisie ? null : t.id)}
                onDeplacer={deplacer}
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-anthracite/60">
            Les pointillés relient les tables que l’on peut coller : le site s’en sert pour asseoir les grandes tablées. Grille : un carreau = une place
            environ.
          </p>
          {erreur && <p className="mt-3 text-sm text-alerte">{erreur}</p>}
        </div>

        <aside className="min-w-0 space-y-6">
          {table ? (
            <FicheTable
              key={table.id}
              table={table}
              voisines={ici.filter((t) => t.id !== table.id)}
              relie={(id) => relie(table.id, id)}
              onBasculer={(id) => basculer(table.id, id)}
              onEnregistrer={(champs) => {
                setTables((ts) => ts.map((u) => (u.id === table.id ? { ...u, ...champs } : u)));
                agir(() => enregistrerTable(table.id, champs));
              }}
              onSupprimer={() => {
                if (!confirm(`Supprimer la table ${table.nom} ? Les réservations qui y étaient placées passeront « à placer ».`)) return;
                setTables((ts) => ts.filter((u) => u.id !== table.id));
                setChoisie(null);
                agir(() => supprimerTable(table.id));
              }}
              onFermer={() => setChoisie(null)}
              enCours={enCours}
            />
          ) : (
            <p className="bg-white p-5 text-sm text-anthracite/70">Touchez une table pour la modifier.</p>
          )}

          <FicheSalle key={salle.id} salle={salle} onChanger={changerSalle} />
        </aside>
      </div>
    </div>
  );
}

function FicheTable({
  table,
  voisines,
  relie,
  onBasculer,
  onEnregistrer,
  onSupprimer,
  onFermer,
  enCours,
}: {
  table: TablePlan;
  voisines: TablePlan[];
  relie: (id: string) => boolean;
  onBasculer: (id: string) => void;
  onEnregistrer: (champs: Pick<TablePlan, "nom" | "places" | "forme" | "largeur" | "hauteur" | "active">) => void;
  onSupprimer: () => void;
  onFermer: () => void;
  enCours: boolean;
}) {
  const [f, setF] = useState({ nom: table.nom, places: table.places, forme: table.forme, largeur: table.largeur, hauteur: table.hauteur, active: table.active });
  useEffect(() => setF({ nom: table.nom, places: table.places, forme: table.forme, largeur: table.largeur, hauteur: table.hauteur, active: table.active }), [table]);
  const modifie = JSON.stringify(f) !== JSON.stringify({ nom: table.nom, places: table.places, forme: table.forme, largeur: table.largeur, hauteur: table.hauteur, active: table.active });
  const proches = [...voisines].sort((a, b) => Math.hypot(a.x - table.x, a.y - table.y) - Math.hypot(b.x - table.x, b.y - table.y));

  return (
    <section className="border-l-4 border-cuivre bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">Table {table.nom}</h2>
        <button onClick={onFermer} className="text-sm text-anthracite/60 underline underline-offset-2">
          Fermer
        </button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-sm">
          Nom
          <input value={f.nom} maxLength={12} onChange={(e) => setF({ ...f, nom: e.target.value })} className="champ mt-1" />
        </label>
        <label className="text-sm">
          Places
          <input type="number" min={1} max={20} value={f.places} onChange={(e) => setF({ ...f, places: Number(e.target.value) })} className="champ mt-1" />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <button onClick={() => setF({ ...f, forme: f.forme === "rond" ? "rect" : "rond" })} className="min-h-10 border border-trait px-3 hover:border-cuivre">
          {f.forme === "rond" ? "Ronde → carrée" : "Carrée → ronde"}
        </button>
        <button onClick={() => setF({ ...f, largeur: f.hauteur, hauteur: f.largeur })} className="min-h-10 border border-trait px-3 hover:border-cuivre">
          Pivoter
        </button>
        <button onClick={() => setF({ ...f, largeur: Math.min(12, f.largeur + 1) })} className="min-h-10 border border-trait px-3 hover:border-cuivre" aria-label="Plus large">
          ↔ +
        </button>
        <button onClick={() => setF({ ...f, largeur: Math.max(1, f.largeur - 1) })} className="min-h-10 border border-trait px-3 hover:border-cuivre" aria-label="Moins large">
          ↔ −
        </button>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />
        Table en service (décochez si elle est rangée)
      </label>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => onEnregistrer(f)} disabled={!modifie || enCours} className="btn !min-h-10">
          Enregistrer
        </button>
        <button onClick={onSupprimer} disabled={enCours} className="min-h-10 border border-trait px-3.5 text-sm hover:border-alerte hover:text-alerte">
          Supprimer
        </button>
      </div>

      <h3 className="mt-6 text-sm font-medium">Peut se coller à</h3>
      {proches.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {proches.map((t) => {
            const oui = relie(t.id);
            return (
              <li key={t.id}>
                <button
                  onClick={() => onBasculer(t.id)}
                  aria-pressed={oui}
                  className={`min-h-10 border px-3 text-sm ${oui ? "border-cuivre bg-cuivre text-white" : "border-trait hover:border-cuivre"}`}
                >
                  {t.nom} <span className="opacity-70">· {t.places}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-anthracite/60">Aucune autre table dans cette salle.</p>
      )}
    </section>
  );
}

function FicheSalle({ salle, onChanger }: { salle: Salle; onChanger: (c: Partial<Salle>) => void }) {
  return (
    <section className="bg-white p-5">
      <h2 className="text-xl">{salle.nom}</h2>
      <label className="mt-4 flex items-start gap-2 text-sm">
        <input type="checkbox" checked={salle.active} onChange={(e) => onChanger({ active: e.target.checked })} className="mt-1" />
        <span>
          Ouverte
          <span className="block text-anthracite/60">Décochez pour ne plus y placer personne (terrasse l’hiver, salle privatisée…).</span>
        </span>
      </label>
      <label className="mt-3 flex items-start gap-2 text-sm">
        <input type="checkbox" checked={salle.reservable_en_ligne} onChange={(e) => onChanger({ reservable_en_ligne: e.target.checked })} className="mt-1" />
        <span>
          Proposée aux clients sur le site
          <span className="block text-anthracite/60">Sinon, seule l’équipe y place des réservations.</span>
        </span>
      </label>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <label>
          Largeur du plan
          <input
            type="number"
            min={6}
            max={60}
            defaultValue={salle.largeur}
            onBlur={(e) => Number(e.target.value) !== salle.largeur && onChanger({ largeur: Math.min(60, Math.max(6, Number(e.target.value) || salle.largeur)) })}
            className="champ mt-1"
          />
        </label>
        <label>
          Hauteur du plan
          <input
            type="number"
            min={6}
            max={60}
            defaultValue={salle.hauteur}
            onBlur={(e) => Number(e.target.value) !== salle.hauteur && onChanger({ hauteur: Math.min(60, Math.max(6, Number(e.target.value) || salle.hauteur)) })}
            className="champ mt-1"
          />
        </label>
      </div>
    </section>
  );
}
