import Image from "next/image";

/** Grand en-tête photographique des pages intérieures. */
export function EnTetePage({ surtitre, titre, intro, image, alt }: { surtitre: string; titre: string; intro?: string; image?: string; alt?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-nuit pt-36 pb-20 text-white sm:pt-44 sm:pb-28">
      {image && <Image src={image} alt={alt ?? ""} fill priority sizes="100vw" className="zoom-lent -z-20 object-cover" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-nuit-profond/80 via-nuit/60 to-nuit/90" aria-hidden />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="surtitre text-or">{surtitre}</p>
        <h1 className="titre mt-4 max-w-3xl text-5xl sm:text-7xl">{titre}</h1>
        {intro && <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">{intro}</p>}
      </div>
    </section>
  );
}
