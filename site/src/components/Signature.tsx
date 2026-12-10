/** Éléments graphiques de la maison, repris de sa carte papier. */

/** Filet cuivre pâle, sobre, comme sur le site d'août. `largeur` est conservé pour compatibilité. */
export function Ornement({ className = "" }: { className?: string; largeur?: string }) {
  return (
    <span className={`flex justify-center ${className}`} aria-hidden>
      <span className="filet-or" />
    </span>
  );
}

/** Titre de rubrique :  — LES ENTRÉES — */
export function TitreRubrique({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h3 id={id} className="flex items-center gap-4">
      <span className="h-px w-8 bg-or" aria-hidden />
      <span className="titre text-3xl text-current sm:text-4xl">{children}</span>
      <span className="h-px w-8 bg-or" aria-hidden />
    </h3>
  );
}

/** Bandeau de mots qui défile lentement. */
export function Defilant({ mots, sombre = false }: { mots: string[]; sombre?: boolean }) {
  const suite = [...mots, ...mots];
  return (
    <div className={`overflow-hidden border-y py-5 ${sombre ? "border-creme/10 bg-nuit-profond" : "border-trait bg-creme-fonce"}`} aria-hidden>
      <div className="defilement flex w-max items-center gap-10 whitespace-nowrap">
        {[...suite, ...suite].map((m, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className={`capitales text-sm ${sombre ? "text-or-pale" : "text-cuivre-fonce"}`}>{m}</span>
            <span className="size-1 rounded-full bg-or" />
          </span>
        ))}
      </div>
    </div>
  );
}
