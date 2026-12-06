import Image from "next/image";
import { Ornement } from "./Signature";

/** En-tête des pages intérieures : grande photo assombrie, titre en capitales cuivrées. */
export function EnTetePage({ surtitre, titre, intro, image, alt }: { surtitre: string; titre: string; intro?: string; image?: string; alt?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-nuit-profond px-5 pb-20 pt-40 text-center text-white sm:pb-28 sm:pt-52">
      {image && <Image src={image} alt={alt ?? ""} fill priority sizes="100vw" className="zoom-lent -z-20 object-cover opacity-50" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-nuit-profond/70 via-nuit-profond/40 to-nuit-profond" aria-hidden />
      <p className="capitales text-xs text-white/60">{surtitre}</p>
      <h1 className="capitales cuivre-degrade mx-auto mt-6 max-w-4xl text-4xl font-extralight sm:text-7xl">{titre}</h1>
      <Ornement className="mt-8" />
      {intro && <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-white/75">{intro}</p>}
    </section>
  );
}
