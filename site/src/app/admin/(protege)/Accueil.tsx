import Link from "next/link";

export type ResumeService = { libelle: string; couverts: number; tables: number; ferme: boolean };

/** Accueil de l'espace équipe : les gestes du quotidien en gros boutons, lisibles sur téléphone. */
export function Accueil({
  prenom,
  date,
  services,
  capacite,
  estGerant,
}: {
  prenom: string;
  date: string;
  services: ResumeService[];
  capacite: number;
  estGerant: boolean;
}) {
  const tuiles = [
    { href: "/admin/reservations?vue=semaine", titre: "Réservations de la semaine", texte: "Les couverts jour par jour, midi et soir." },
    { href: "/admin/reservations#ajouter", titre: "Ajouter une réservation", texte: "Un client a appelé ou passe à l’improviste." },
    { href: "/admin/sur-place", titre: "Vendre une carte cadeau", texte: "Un client l’achète au comptoir." },
    { href: "/admin/registre", titre: "Toutes les cartes cadeaux", texte: "Retrouver une carte, renvoyer un e-mail." },
    ...(estGerant
      ? [{ href: "/admin/reservations/reglages", titre: "Fermer un jour ou un service", texte: "Congés, privatisation, jour férié, horaires." }]
      : []),
  ];

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-3xl">Bonjour {prenom}</h1>
        <p className="mt-1 text-anthracite/70 first-letter:uppercase">{date}</p>
      </div>

      <Link
        href="/admin/valider"
        className="group flex items-center justify-between gap-6 bg-cuivre px-6 py-7 text-white shadow-sm transition-colors hover:bg-cuivre-fonce sm:px-10 sm:py-10"
      >
        <span>
          <span className="block text-2xl sm:text-3xl">Valider une carte cadeau</span>
          <span className="mt-2 block text-white/85">Le client paie avec une carte : saisissez son code ou scannez-la.</span>
        </span>
        <span aria-hidden className="text-4xl transition-transform group-hover:translate-x-1">
          →
        </span>
      </Link>

      <section>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl">Aujourd’hui</h2>
          <Link href="/admin/reservations" className="text-sm text-cuivre-fonce underline underline-offset-2">
            Voir le détail
          </Link>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {services.map((s) => (
            <Link key={s.libelle} href="/admin/reservations" className="flex items-center justify-between bg-white px-5 py-5 transition-shadow hover:shadow-md">
              <span className="text-lg">{s.libelle}</span>
              {s.ferme ? (
                <span className="text-sm text-alerte">Fermé</span>
              ) : (
                <span className="text-right">
                  <strong className="text-3xl font-normal tabular-nums">{s.couverts}</strong>
                  <span className="text-sm text-anthracite/60">
                    {" "}
                    / {capacite} couverts
                    <br />
                    {s.tables} table{s.tables > 1 ? "s" : ""}
                  </span>
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl">Que voulez-vous faire ?</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {tuiles.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="flex h-full items-center justify-between gap-4 bg-white px-5 py-5 transition-shadow hover:shadow-md">
                <span>
                  <span className="block text-lg">{t.titre}</span>
                  <span className="mt-1 block text-sm text-anthracite/70">{t.texte}</span>
                </span>
                <span aria-hidden className="text-2xl text-cuivre">
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
