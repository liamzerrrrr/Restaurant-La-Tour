import Image from "next/image";
import Link from "next/link";

const MONTANTS = [50, 100, 150];

/**
 * Les bons cadeaux en vitrine, sur une photo de plat : trois montants ronds
 * et le montant libre. « Offrir » ouvre le formulaire avec le montant rempli.
 * Aucun prix de menu ici : la carte peut changer à tout moment.
 */
export function ChoixBons({ minEuros, maxEuros, validite }: { minEuros: number; maxEuros: number; validite: string }) {
  const carte =
    "flex min-h-[13rem] flex-col sm:min-h-[19rem] border border-creme/20 bg-nuit/60 text-center text-creme shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md";
  const bouton = "titre block w-full bg-cuivre py-3 text-lg uppercase sm:py-4 sm:text-xl tracking-[0.12em] text-creme transition-colors hover:bg-cuivre-fonce";
  return (
    <section aria-labelledby="titre-bons" className="relative isolate overflow-hidden py-20 sm:py-28">
      <Image
        src="/images/photos/assiette-betterave-fleurs-restaurant-la-tour.webp"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-nuit-profond/35" aria-hidden />
      <h2 id="titre-bons" className="sr-only">
        Choisir un bon cadeau
      </h2>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 sm:gap-5 sm:px-5 lg:grid-cols-4">
        {MONTANTS.map((m) => (
          <div key={m} className={carte}>
            <div className="flex flex-1 flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-8">
              <p className="titre text-base uppercase tracking-[0.08em] sm:text-2xl">Bon cadeau</p>
              <p className="titre mt-4 text-4xl tabular-nums sm:mt-6 sm:text-6xl text-or-pale">{m} €</p>
              <p className="mt-4 text-xs text-creme/75 sm:mt-6 sm:text-sm">Valable {validite}</p>
            </div>
            <Link href={`/offrir?montant=${m}#formulaire`} className={bouton}>
              Offrir
            </Link>
          </div>
        ))}
        <form action="/offrir#formulaire" method="get" className={carte}>
          <div className="flex flex-1 flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-8">
            <label htmlFor="montant-libre" className="titre text-base uppercase tracking-[0.08em] sm:text-2xl">
              Montant libre
            </label>
            <div className="relative mt-4 w-28 sm:mt-5 sm:w-36">
              <input
                id="montant-libre"
                name="montant"
                type="number"
                inputMode="numeric"
                min={minEuros}
                max={maxEuros}
                step={1}
                required
                placeholder="80"
                className="w-full border-b border-or-pale/60 bg-transparent pb-1 pr-7 text-center titre text-4xl tabular-nums text-or-pale sm:text-5xl outline-none placeholder:text-creme/25 focus:border-or-pale [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="titre pointer-events-none absolute right-0 bottom-2 text-2xl sm:text-3xl text-or-pale">€</span>
            </div>
            <p className="mt-4 text-xs text-creme/75 sm:mt-5 sm:text-sm">
              De {minEuros} à {maxEuros} € · valable {validite}
            </p>
          </div>
          <button type="submit" className={bouton}>
            Offrir
          </button>
        </form>
      </div>
    </section>
  );
}
