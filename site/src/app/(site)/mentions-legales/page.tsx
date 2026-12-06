import type { Metadata } from "next";
import { MAISON } from "@/lib/maison";

export const metadata: Metadata = { title: "Mentions légales", robots: { index: false } };

export default function PageMentions() {
  const s = MAISON.societe;
  return (
    <main className="mx-auto max-w-3xl px-5 pb-24 pt-36 sm:px-8">
      <h1 className="titre text-5xl text-nuit">Mentions légales</h1>
      <div className="mt-10 space-y-8 leading-relaxed [&_h2]:titre [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:text-nuit">
        <section>
          <h2>Éditeur</h2>
          <p>
            {s.raison}, {s.forme}, {MAISON.adresse}, {MAISON.ville}. {s.rcs}, SIRET {s.siret}. TVA intracommunautaire {s.tva}.
            <br />
            Téléphone : {MAISON.telephone} · E-mail : {MAISON.email}
            <br />
            Directeur de la publication : {s.directeur}.
          </p>
        </section>
        <section>
          <h2>Hébergement</h2>
          <p>
            Site : Netlify, Inc., San Francisco, États-Unis (netlify.com). Données (réservations, cartes cadeaux) :
            Supabase, serveurs situés dans l’Union européenne.
          </p>
        </section>
        <section>
          <h2>Propriété intellectuelle</h2>
          <p>Les textes, photographies, marques et logos de ce site sont la propriété de {s.raison} et ne peuvent être reproduits sans autorisation.</p>
        </section>
      </div>
    </main>
  );
}
