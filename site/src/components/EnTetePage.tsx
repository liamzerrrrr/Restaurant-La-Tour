import Image from "next/image";
import { Ornement } from "./Signature";

/** En-tête des pages intérieures : grande photo assombrie, sur-titre, filet et titre serif. */
export function EnTetePage({ surtitre, titre, intro, image, alt }: { surtitre: string; titre: string; intro?: string; image?: string; alt?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-nuit px-5 pb-20 pt-40 text-center text-creme sm:pb-28 sm:pt-52">
      {image && <Image src={image} alt={alt ?? ""} fill priority sizes="100vw" className="zoom-lent -z-20 object-cover opacity-50" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-nuit/70 via-nuit/40 to-nuit" aria-hidden />
      <p className="surtitre text-or">{surtitre}</p>
      <Ornement className="mt-5" />
      <h1 className="titre mx-auto mt-6 max-w-4xl text-[clamp(2.5rem,7vw,5rem)] leading-[0.98] text-creme">{titre}</h1>
      {intro && <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-creme/80">{intro}</p>}
    </section>
  );
}
