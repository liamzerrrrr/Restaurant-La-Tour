/**
 * Logo officiel du restaurant (repris de l'ancien site, nv-logo-dore.svg) :
 * la colline et la tour sarrasine, « La Tour » et « RESTAURANT ».
 * Version crème, pour les fonds sombres du site.
 */
export function Logo({ taille = "normale", compact = false }: { taille?: "normale" | "grande"; compact?: boolean }) {
  const grande = taille === "grande";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo/la-tour-logo-creme.svg"
      alt="Restaurant La Tour"
      width={354}
      height={82}
      className={`block w-auto transition-all duration-500 ${grande ? "h-14" : compact ? "h-9 sm:h-10" : "h-10 sm:h-12"}`}
    />
  );
}
