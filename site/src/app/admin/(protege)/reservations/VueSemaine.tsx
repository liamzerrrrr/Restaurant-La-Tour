import Link from "next/link";

export type CaseService = { couverts: number; tables: number; ferme: boolean };
export type JourSemaine = { jour: string; libelle: string; estAujourdhui: boolean; midi: CaseService; soir: CaseService };

function Case({ c, capacite, libelle }: { c: CaseService; capacite: number; libelle: string }) {
  if (c.ferme) return <span className="flex justify-between text-sm"><span className="text-anthracite/70">{libelle}</span><span className="text-alerte">Fermé</span></span>;
  const couleur = c.couverts > capacite ? "text-alerte" : c.couverts >= capacite * 0.85 ? "text-cuivre-fonce" : c.couverts ? "text-ok" : "text-anthracite/40";
  return (
    <span className="flex items-baseline justify-between gap-2">
      <span className="text-sm text-anthracite/70">{libelle}</span>
      <span className="whitespace-nowrap">
        <strong className={`text-2xl font-normal tabular-nums ${couleur}`}>{c.couverts}</strong>
        <span className="text-xs text-anthracite/60"> couv. · {c.tables} table{c.tables > 1 ? "s" : ""}</span>
      </span>
    </span>
  );
}

/** Vue semaine : un bloc par jour, midi et soir ; un clic ouvre le détail du jour. */
export function VueSemaine({ jours, capacite }: { jours: JourSemaine[]; capacite: number }) {
  return (
    <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {jours.map((j) => (
        <li key={j.jour}>
          <Link
            href={`/admin/reservations?jour=${j.jour}`}
            className={`flex h-full flex-col gap-3 bg-white p-4 transition-shadow hover:shadow-md ${j.estAujourdhui ? "outline outline-2 outline-cuivre" : ""}`}
          >
            <span>
              {j.estAujourdhui && <span className="surtitre block text-[0.6rem] text-cuivre-fonce">Aujourd’hui</span>}
              <span className="block text-lg first-letter:uppercase">{j.libelle}</span>
            </span>
            <Case c={j.midi} capacite={capacite} libelle="Midi" />
            <Case c={j.soir} capacite={capacite} libelle="Soir" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
