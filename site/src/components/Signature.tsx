/** Éléments graphiques de la maison, repris de sa carte papier. */

/** Filet cuivré avec losange central :  ———— ◆ ———— */
export function Ornement({ className = "", largeur = "w-40" }: { className?: string; largeur?: string }) {
  return (
    <span className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      <span className={`h-px ${largeur} bg-gradient-to-r from-transparent to-cuivre`} />
      <span className="size-2 rotate-45 border border-cuivre" />
      <span className={`h-px ${largeur} bg-gradient-to-l from-transparent to-cuivre`} />
    </span>
  );
}

/** Titre de rubrique :  — LES ENTRÉES — */
export function TitreRubrique({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h3 id={id} className="flex items-center gap-4">
      <span className="h-px w-8 bg-cuivre" aria-hidden />
      <span className="capitales cuivre-degrade text-lg sm:text-xl">{children}</span>
      <span className="h-px w-8 bg-cuivre" aria-hidden />
    </h3>
  );
}

/** Bandeau de mots qui défile lentement. */
export function Defilant({ mots, sombre = false }: { mots: string[]; sombre?: boolean }) {
  const suite = [...mots, ...mots];
  return (
    <div className={`overflow-hidden border-y py-5 ${sombre ? "border-white/10 bg-nuit-profond" : "border-trait bg-creme"}`} aria-hidden>
      <div className="defilement flex w-max items-center gap-10 whitespace-nowrap">
        {[...suite, ...suite].map((m, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className={`capitales text-sm ${sombre ? "text-or-pale" : "text-cuivre-fonce"}`}>{m}</span>
            <span className="size-1.5 rotate-45 bg-cuivre" />
          </span>
        ))}
      </div>
    </div>
  );
}
