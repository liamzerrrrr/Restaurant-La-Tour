import type { Metadata } from "next";
import { BoutonReserver } from "@/components/BoutonReserver";
import { EnTetePage } from "@/components/EnTetePage";
import { GalerieMosaique } from "@/components/GalerieMosaique";
import { PHOTOS_GALERIE } from "@/lib/galerie";

export const metadata: Metadata = {
  title: "Galerie photos",
  description:
    "Les assiettes du chef, la cuisine, la salle et la terrasse panoramique face à l’étang de Montady : le Restaurant La Tour en images.",
};

export default function PageGalerie() {
  return (
    <main>
      <EnTetePage
        surtitre="En images"
        titre="La galerie"
        intro="Les assiettes du moment, la cuisine, la salle et la terrasse face à l’étang : un avant-goût de votre table."
        image="/images/photos/porcelet-grille-shiitakes-restaurant-la-tour.webp"
        alt=""
      />

      <section className="bg-papier">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <GalerieMosaique photos={PHOTOS_GALERIE} />
        </div>
      </section>

      <section className="bg-nuit px-5 py-24 text-center text-creme sm:px-8">
        <p className="surtitre text-or">À votre tour</p>
        <h2 className="titre mx-auto mt-5 max-w-3xl text-4xl sm:text-5xl">Venez goûter, plutôt que regarder</h2>
        <div className="mt-10 flex justify-center">
          <BoutonReserver className="btn btn-clair" />
        </div>
      </section>
    </main>
  );
}
