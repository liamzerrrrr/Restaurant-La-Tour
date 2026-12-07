/**
 * Logo de la maison, redessiné en vectoriel d'après la carte du restaurant
 * (repris du site d'août) : la ligne de colline surmontée de la tour, puis
 * « La Tour » et « RESTAURANT ». Il prend la couleur du contexte.
 */
export function Logo({ taille = "normale", compact = false }: { taille?: "normale" | "grande"; compact?: boolean }) {
  const grande = taille === "grande";
  return (
    <span className="flex flex-col items-center leading-none">
      <svg
        viewBox="0 0 120 30"
        aria-hidden
        className={`w-auto transition-all duration-500 ${grande ? "h-7" : compact ? "h-3.5" : "h-5"}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 26c14-.6 26-3 35-8l7-4h4v-6h3.5V4h7v4H62v6h4l7 4c9 5 21 7.4 35 8" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={`titre italic tracking-wide transition-all duration-500 ${grande ? "mt-2 text-4xl" : compact ? "mt-1 text-xl" : "mt-1.5 text-2xl"}`}>
        La Tour
      </span>
      <span className={`surtitre mt-1 opacity-70 ${grande ? "text-[0.6rem]" : "text-[0.5rem]"}`}>Restaurant</span>
    </span>
  );
}
