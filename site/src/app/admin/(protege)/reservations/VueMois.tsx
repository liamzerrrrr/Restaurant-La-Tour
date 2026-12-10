import Link from "next/link";

export type CaseMois = { couverts: number; tables: number; ferme: boolean };
export type JourMois = { jour: string; numero: number; dansLeMois: boolean; estAujourdhui: boolean; passe: boolean; midi: CaseMois; soir: CaseMois };

const ENTETES = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function Ligne({ c, capacite, lettre }: { c: CaseMois; capacite: number; lettre: string }) {
  const vide = c.ferme && !c.couverts;
  const couleur = c.couverts > capacite ? "text-alerte" : c.couverts >= capacite * 0.85 ? "text-cuivre-fonce" : c.couverts ? "text-ok" : "text-anthracite/30";
  return (
    <span className="flex items-baseline justify-between gap-1 leading-tight">
      <span className="text-[0.65rem] uppercase text-anthracite/50 sm:text-xs">{lettre}</span>
      {vide ? (
        <span className="text-[0.65rem] text-anthracite/30 sm:text-xs">–</span>
      ) : (
        <span className="whitespace-nowrap">
          <strong className={`text-sm font-normal tabular-nums sm:text-lg ${couleur}`}>{c.couverts}</strong>
          <span className="hidden text-xs text-anthracite/50 lg:inline"> couv.</span>
        </span>
      )}
    </span>
  );
}

/** Vue mois : calendrier, couverts du midi et du soir par jour ; un clic ouvre le détail du jour. */
export function VueMois({ jours, capacite }: { jours: JourMois[]; capacite: number }) {
  return (
    <div className="mt-6">
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {ENTETES.map((e) => (
          <span key={e} className="pb-1 text-center text-[0.65rem] uppercase tracking-wider text-anthracite/60 sm:text-xs">
            {e}
          </span>
        ))}
        {jours.map((j) => {
          if (!j.dansLeMois) return <span key={j.jour} aria-hidden="true" />;
          const fermeTout = j.midi.ferme && j.soir.ferme && !j.midi.couverts && !j.soir.couverts;
          return (
            <Link
              key={j.jour}
              href={`/admin/reservations?jour=${j.jour}`}
              aria-label={`${j.numero} : ${fermeTout ? "fermé" : `${j.midi.couverts} couverts le midi, ${j.soir.couverts} le soir`}`}
              className={`flex min-h-[4.5rem] min-w-0 flex-col gap-0.5 p-1.5 transition-shadow hover:shadow-md sm:min-h-24 sm:gap-1 sm:p-2.5 ${
                fermeTout ? "bg-creme-fonce/60" : "bg-white"
              } ${j.passe ? "opacity-60" : ""} ${j.estAujourdhui ? "outline outline-2 outline-cuivre" : ""}`}
            >
              <span className={`text-xs sm:text-sm ${j.estAujourdhui ? "font-semibold text-cuivre-fonce" : "text-anthracite/80"}`}>{j.numero}</span>
              {fermeTout ? (
                <span className="mt-auto text-[0.65rem] text-anthracite/50 sm:text-xs">Fermé</span>
              ) : (
                <>
                  <Ligne c={j.midi} capacite={capacite} lettre="M" />
                  <Ligne c={j.soir} capacite={capacite} lettre="S" />
                </>
              )}
            </Link>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-anthracite/60">M = midi, S = soir (couverts). Touchez un jour pour voir les réservations.</p>
    </div>
  );
}
