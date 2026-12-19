/**
 * Photos de la page /galerie. Pour ajouter une photo : la déposer en WebP dans
 * public/images/photos/, puis ajouter une ligne ici (les plus récentes en haut).
 * l et h = dimensions réelles du fichier, pour que la mosaïque ne saute pas au chargement.
 */

export const CATEGORIES_GALERIE = ["Assiettes", "En cuisine", "Salle et terrasse", "Face à l’étang"] as const;
export type CategorieGalerie = (typeof CATEGORIES_GALERIE)[number];

export type PhotoGalerie = {
  src: string;
  alt: string;
  legende?: string;
  categorie: CategorieGalerie;
  l: number;
  h: number;
};

const p = (fichier: string) => `/images/photos/${fichier}.webp`;

export const PHOTOS_GALERIE: PhotoGalerie[] = [
  {
    src: p("porcelet-grille-shiitakes-restaurant-la-tour"),
    alt: "Porcelet grillé, shiitakés rôtis, pommes grenaille et julienne de carottes, dressé sur la fonte",
    legende: "Porcelet grillé, shiitakés rôtis, pommes grenaille et julienne de carottes",
    categorie: "Assiettes",
    l: 1080,
    h: 1350,
  },
  { src: p("viande-grillee-girolles-restaurant-la-tour"), alt: "Viande grillée, girolles et légumes croquants", categorie: "Assiettes", l: 1351, h: 1800 },
  { src: p("poisson-cru-grenade-restaurant-la-tour"), alt: "Entrée de poisson cru, grains de grenade et émulsion", categorie: "Assiettes", l: 1080, h: 1350 },
  { src: p("enseigne-restaurant-la-tour-montady"), alt: "L’enseigne du restaurant La Tour, en acier découpé", categorie: "Salle et terrasse", l: 1800, h: 1200 },
  { src: p("dressage-lamelles-de-truffe-la-tour"), alt: "En cuisine, une pensée posée sur des lamelles de truffe", categorie: "En cuisine", l: 1080, h: 1350 },
  { src: p("assiette-betterave-fleurs-restaurant-la-tour"), alt: "Assiette de betteraves, tuiles rouges et pensée jaune, vue du dessus", categorie: "Assiettes", l: 1440, h: 1800 },
  { src: p("terrasse-panoramique-vue-etang-restaurant-la-tour"), alt: "La terrasse panoramique du restaurant, face à l’étang", categorie: "Salle et terrasse", l: 1800, h: 1200 },
  { src: p("sauce-nappee-viande-girolles-la-tour"), alt: "La sauce nappée sur une viande grillée, au moment du service", categorie: "Assiettes", l: 1351, h: 1800 },
  { src: p("flambage-en-cuisine-restaurant-la-tour"), alt: "Un flambage en cuisine", categorie: "En cuisine", l: 1080, h: 1080 },
  { src: p("salle-restaurant-la-tour-montady"), alt: "La salle du restaurant, fauteuils cuivrés et suspensions dorées", categorie: "Salle et terrasse", l: 819, h: 1024 },
  { src: p("poisson-cru-oignon-rouge-restaurant-la-tour"), alt: "Poisson cru mariné, oignon rouge et tuile croustillante", categorie: "Assiettes", l: 1200, h: 1800 },
  {
    src: p("porcelet-grille-servi-sur-la-fonte-la-tour"),
    alt: "Le porcelet grillé servi sur sa plaque en fonte, à table",
    legende: "Une assiette dressée sur la fonte, servie comme on reçoit chez soi",
    categorie: "Assiettes",
    l: 1080,
    h: 1350,
  },
  { src: p("vue-etang-de-montady-depuis-la-tour"), alt: "L’étang de Montady et ses parcelles en étoile, vus depuis le restaurant", categorie: "Face à l’étang", l: 1800, h: 1200 },
  { src: p("terrine-pensee-comestible-restaurant-la-tour"), alt: "Terrine dressée, perles noires et pensée comestible", categorie: "Assiettes", l: 1351, h: 1800 },
  { src: p("truffes-noires-cuisine-restaurant-la-tour"), alt: "Truffes noires sur le plan de travail de la cuisine", categorie: "En cuisine", l: 1351, h: 1800 },
  { src: p("table-dressee-terrasse-restaurant-la-tour"), alt: "Une table dressée sur la terrasse, au soleil", categorie: "Salle et terrasse", l: 1024, h: 1024 },
  { src: p("filet-de-poisson-tuile-croustillante-la-tour"), alt: "Filet de poisson, tuile croustillante et jeunes pousses", categorie: "Assiettes", l: 1351, h: 1800 },
  { src: p("equipe-restaurant-la-tour-montady"), alt: "L’équipe du Restaurant La Tour réunie sur la terrasse", categorie: "En cuisine", l: 1800, h: 1351 },
  { src: p("salle-et-cave-a-vins-restaurant-la-tour"), alt: "Tables dressées devant la cave à vins du restaurant", categorie: "Salle et terrasse", l: 1200, h: 1800 },
  { src: p("poisson-croute-d-herbes-restaurant-la-tour"), alt: "Un poisson rôti en croûte d’herbes, dans sa nage", categorie: "Assiettes", l: 1365, h: 1024 },
  { src: p("dressage-assiette-cuisine-restaurant-la-tour"), alt: "En cuisine, le dressage d’une assiette", categorie: "En cuisine", l: 1200, h: 1800 },
  { src: p("terrasse-ombragee-restaurant-la-tour-montady"), alt: "La terrasse couverte, stores baissés sur la campagne", categorie: "Salle et terrasse", l: 1800, h: 1200 },
  { src: p("pave-de-poisson-haricots-verts-la-tour"), alt: "Pavé de poisson snacké sur haricots verts", categorie: "Assiettes", l: 1440, h: 1800 },
  { src: p("bar-restaurant-la-tour-montady"), alt: "Le comptoir du bar et ses tireuses", categorie: "Salle et terrasse", l: 1200, h: 1800 },
  { src: p("etang-de-montady-vue-aerienne-etoile"), alt: "L’étang asséché de Montady et son étoile de parcelles, vu du ciel", categorie: "Face à l’étang", l: 1800, h: 1013 },
  { src: p("dessert-fruits-chantilly-restaurant-la-tour"), alt: "Dessert de fruits frais, chantilly et coulis rouge", categorie: "Assiettes", l: 1200, h: 1800 },
  { src: p("devanture-entree-restaurant-la-tour"), alt: "L’entrée du restaurant et du bar, côté rue", categorie: "Salle et terrasse", l: 1800, h: 1200 },
];
