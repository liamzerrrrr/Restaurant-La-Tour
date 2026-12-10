import Link from "next/link";
import { IconeCadeau, IconeCalendrier, IconeSac, IconeScanner, IconeTelephone } from "./Icones";

export type ResaDuJour = { id: string; heure: string; nom: string; couverts: number; telephone: string; message: string | null; venue: boolean };
export type ResumeService = { libelle: string; couverts: number; tables: number; ferme: boolean; liste: ResaDuJour[] };

/**
 * Accueil de l'espace équipe : les 3 gestes du quotidien en gros boutons, puis
 * les réservations du jour, lisibles d'un coup d'œil, sans avoir à chercher.
 */
export function Accueil({
  prenom,
  date,
  services,
  capacite,
  foieGras = null,
}: {
  prenom: string;
  date: string;
  services: ResumeService[];
  capacite: number;
  foieGras?: { aujourdhui: number; aVenir: number } | null;
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-8">
      <div>
        <h1 className="text-3xl">Bonjour {prenom}</h1>
        <p className="mt-1 text-anthracite/70 first-letter:uppercase">{date}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          href="/admin/valider"
          className="group flex items-center gap-4 bg-cuivre px-5 py-6 text-white shadow-sm transition-colors hover:bg-cuivre-fonce sm:col-span-3 sm:px-8 sm:py-8"
        >
          <span className="grid size-12 shrink-0 place-items-center bg-white/15 [&_svg]:size-7">
            <IconeScanner />
          </span>
          <span className="flex-1">
            <span className="block text-xl sm:text-2xl">Valider une carte cadeau</span>
            <span className="mt-1 block text-sm text-white/85 sm:text-base">Le client paie avec une carte : scannez-la ou tapez son code.</span>
          </span>
          <span aria-hidden className="text-3xl transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
        <Action href="/admin/reservations#ajouter" titre="Noter une réservation" texte="Un client appelle" Icone={IconeTelephone} />
        <Action href="/admin/sur-place" titre="Vendre une carte cadeau" texte="Au comptoir" Icone={IconeCadeau} />
        <Action href="/admin/reservations?vue=semaine" titre="Voir la semaine" texte="Couverts midi et soir" Icone={IconeCalendrier} />
      </div>

      {foieGras && (
        <Link href="/admin/commandes" className="flex items-center gap-4 border-l-4 border-cuivre bg-white px-5 py-4 transition-shadow hover:shadow-md">
          <span className="text-cuivre-fonce [&_svg]:size-7">
            <IconeSac />
          </span>
          <span className="flex-1">
            <span className="block text-lg leading-tight">Foie gras de Noël</span>
            <span className="mt-0.5 block text-sm text-anthracite/70">
              {foieGras.aujourdhui
                ? `${foieGras.aujourdhui} commande${foieGras.aujourdhui > 1 ? "s" : ""} à remettre aujourd’hui`
                : "Rien à remettre aujourd’hui"}
              {` · ${foieGras.aVenir} à venir au total`}
            </span>
          </span>
          <span aria-hidden className="text-2xl text-cuivre">
            ›
          </span>
        </Link>
      )}

      <section>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl">Réservations d’aujourd’hui</h2>
          <Link href="/admin/reservations" className="text-sm text-cuivre-fonce underline underline-offset-2">
            Gérer
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {services.map((s) => (
            <div key={s.libelle} className="min-w-0 bg-white">
              <div className="flex items-baseline justify-between border-b border-trait px-5 py-4">
                <h3 className="text-lg">{s.libelle}</h3>
                {s.ferme ? (
                  <span className="text-sm text-alerte">Fermé</span>
                ) : (
                  <span className="text-sm text-anthracite/60">
                    <strong className={`text-2xl font-normal tabular-nums ${s.couverts > capacite ? "text-alerte" : "text-anthracite"}`}>{s.couverts}</strong> / {capacite}{" "}
                    couverts
                  </span>
                )}
              </div>
              {s.liste.length ? (
                <ul className="divide-y divide-trait">
                  {s.liste.map((r) => (
                    <li key={r.id} className={`flex items-baseline gap-4 px-5 py-3 ${r.venue ? "text-anthracite/50" : ""}`}>
                      <span className="w-12 shrink-0 tabular-nums">{r.heure}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">
                          {r.nom} <span className="text-anthracite/60">· {r.couverts} pers.</span>
                          {r.venue && <span className="ml-2 text-xs text-ok">arrivé</span>}
                        </span>
                        {r.message && <span className="block break-words text-sm italic text-anthracite/70">{r.message}</span>}
                      </span>
                      <a href={`tel:${r.telephone.replace(/\s/g, "")}`} className="shrink-0 text-sm text-cuivre-fonce" aria-label={`Appeler ${r.nom}`}>
                        Appeler
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-6 text-center text-sm text-anthracite/60">Aucune réservation pour l’instant.</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Action({ href, titre, texte, Icone }: { href: string; titre: string; texte: string; Icone: () => React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-4 bg-white px-5 py-4 transition-shadow hover:shadow-md sm:flex-col sm:items-start sm:gap-3 sm:py-5">
      <span className="text-cuivre-fonce [&_svg]:size-7">
        <Icone />
      </span>
      <span className="flex-1">
        <span className="block text-lg leading-tight">{titre}</span>
        <span className="mt-0.5 block text-sm text-anthracite/65">{texte}</span>
      </span>
      <span aria-hidden className="text-2xl text-cuivre sm:hidden">
        ›
      </span>
    </Link>
  );
}
