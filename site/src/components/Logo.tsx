/**
 * Mot-symbole provisoire. Dès que le logo doré vectoriel est fourni
 * (public/logo-la-tour.svg), il remplace ce bloc ici, et partout d'un coup.
 */
export function Logo({ taille = "normale" }: { taille?: "normale" | "grande" }) {
  return (
    <span className="flex flex-col items-start leading-none">
      <span className={`titre italic text-or ${taille === "grande" ? "text-5xl" : "text-[1.9rem]"}`}>La Tour</span>
      <span className={`surtitre mt-1 text-current/75 ${taille === "grande" ? "text-xs" : "text-[0.56rem]"}`}>Restaurant · Montady</span>
    </span>
  );
}
