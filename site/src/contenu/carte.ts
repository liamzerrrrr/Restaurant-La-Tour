/**
 * La carte du Restaurant La Tour, relevée sur latourdemontady.com le
 * 6 décembre 2026 (carte d'automne-hiver et carte des vins de novembre 2026).
 * Règle : rien n'est inventé. Quand la carte change, on modifie ce fichier
 * (ou, plus tard, l'espace équipe).
 */

export type Plat = { nom: string; detail?: string; prix: number; note?: string };
export type Rubrique = { titre: string; plats: Plat[]; mention?: string };

export const CARTE: Rubrique[] = [
  {
    titre: "Les entrées",
    plats: [
      { nom: "Les tagliatelles de seiche", detail: "Vierge de légumes d’automne, jus crémeux de coquillages et poutargue", prix: 20 },
      { nom: "Les gnocchis soufflés au vieux parmesan", detail: "Crème légère au guanciale, vinaigrette d’herbes", prix: 19 },
      { nom: "La noisette de ris de veau dorée", detail: "Sur nid de kadaïf, poire fondante et jus réduit au vin jaune", prix: 24 },
      { nom: "Crudo de Saint-Jacques et langoustine", detail: "Pomme Granny Smith, leche de tigre aux agrumes et huile fumée de carapaces", prix: 25 },
      {
        nom: "Le pressé de sanglier confit",
        detail: "Cœur de foie gras mi-cuit, mousseline de topinambour fumé, truffe noire et jus de venaison au cassis",
        prix: 24,
      },
    ],
  },
  {
    titre: "Les plats",
    plats: [
      { nom: "La noisette de bœuf Aubrac", detail: "Grillée à la braise, jus corsé", prix: 26 },
      { nom: "Le pigeonneau fermier en habit de chou", detail: "Foie gras, jus au Banyuls", prix: 28 },
      { nom: "Le dos de bar de ligne", detail: "Nage de crustacés", prix: 25 },
      { nom: "Le filet de flétan rôti", detail: "Beurre blanc perlé au caviar de hareng fumé", prix: 24 },
      { nom: "Le retour du chef", detail: "Viande de race", prix: 26, note: "À demander" },
      { nom: "Le homard bleu", detail: "Crème iodée aux œufs de poisson et salicorne", prix: 43 },
    ],
  },
  {
    titre: "Fromages et desserts",
    mention: "Tout est fait maison : merci de commander votre dessert en même temps que votre plat.",
    plats: [
      { nom: "Assiette de fromages", prix: 9 },
      { nom: "Marron d’automne", detail: "Cœur cassis croustillant, praliné noisette", prix: 9 },
      { nom: "Nuage de calisson d’Aix", detail: "Sorbet mandarine", prix: 9 },
      { nom: "Soufflé chaud au chocolat noir", detail: "Glace noisette torréfiée", prix: 9, note: "Shooter de Baileys en supplément : 3 €" },
    ],
  },
];

export type Menu = {
  nom: string;
  prix: number;
  etapes: { choix: { nom: string; detail?: string; supplement?: number }[] }[];
  mention?: string;
};

export const MENUS: Menu[] = [
  {
    nom: "Le Découverte",
    prix: 35.9,
    etapes: [
      {
        choix: [
          { nom: "Les tagliatelles de seiche", detail: "vierge de légumes d’automne, jus crémeux de coquillages et poutargue" },
          { nom: "Les gnocchis soufflés", detail: "au vieux parmesan, crème légère au guanciale, vinaigrette d’herbes" },
        ],
      },
      { choix: [{ nom: "Le dos de bar de ligne", detail: "nage de crustacés" }, { nom: "La noisette de bœuf Aubrac", detail: "grillée à la braise, jus corsé" }] },
      { choix: [{ nom: "Assiette de fromages" }, { nom: "Dessert au choix" }] },
    ],
  },
  {
    nom: "L’Oppidum",
    prix: 40.9,
    etapes: [
      {
        choix: [
          { nom: "La noisette de ris de veau dorée", detail: "sur nid de kadaïf, poire fondante et jus réduit au vin jaune" },
          { nom: "Crudo de Saint-Jacques et langoustine", detail: "pomme Granny Smith, leche de tigre aux agrumes et huile fumée de carapaces" },
          {
            nom: "Le pressé de sanglier confit",
            detail: "cœur de foie gras mi-cuit, mousseline de topinambour fumé, truffe noire et jus de venaison au cassis",
            supplement: 3,
          },
        ],
      },
      {
        choix: [
          { nom: "Le pigeonneau fermier", detail: "en habit de chou, foie gras, jus au Banyuls" },
          { nom: "Le filet de flétan rôti", detail: "beurre blanc perlé au caviar de hareng fumé" },
          { nom: "Le retour du chef", detail: "viande de race (à demander)" },
        ],
      },
      { choix: [{ nom: "Assiette de fromages" }] },
      { choix: [{ nom: "Dessert au choix" }] },
    ],
  },
  {
    nom: "Le Dégustation",
    prix: 69,
    mention: "Menu en cinq temps, servi à toute la table.",
    etapes: [
      {
        choix: [
          {
            nom: "Le pressé de sanglier confit",
            detail: "cœur de foie gras mi-cuit, mousseline de topinambour fumé, truffe noire et jus de venaison au cassis",
          },
        ],
      },
      { choix: [{ nom: "Le homard bleu", detail: "crème iodée aux œufs de poisson et salicorne" }] },
      { choix: [{ nom: "Le retour du chef", detail: "viande de race (à demander)" }] },
      { choix: [{ nom: "Assiette de fromages" }] },
      { choix: [{ nom: "Dessert au choix" }] },
    ],
  },
  {
    nom: "Menu enfant",
    prix: 12,
    mention: "Jusqu’à 12 ans.",
    etapes: [
      { choix: [{ nom: "Fingers de poulet" }, { nom: "Filet de poisson avec frites" }] },
      { choix: [{ nom: "Crème chocolat" }, { nom: "Glace" }] },
      { choix: [{ nom: "Un sirop au choix" }] },
    ],
  },
];

export const MIDI = {
  titre: "Les + du midi",
  sousTitre: "Au déjeuner, uniquement en semaine. Les plats du jour sont à l’ardoise.",
  lignes: [
    { nom: "Entrée, plat et dessert", prix: 22.9 },
    { nom: "Entrée et plat, ou plat et dessert", prix: 18.9 },
    { nom: "Plat du jour", prix: 16.9 },
    { nom: "Dessert du jour", prix: 6 },
    { nom: "Filet de bœuf de race et frites maison", prix: 22.9 },
    { nom: "Filet de bœuf de race, frites maison et dessert du jour", prix: 26.9 },
  ],
};

export type Boisson = { nom: string; prix: number; detail?: string };
export const BOISSONS: { titre: string; lignes: Boisson[] }[] = [
  {
    titre: "Apéritifs",
    lignes: [
      { nom: "Ricard", prix: 4.5 },
      { nom: "Kir", prix: 4.5 },
      { nom: "Martini", prix: 5 },
      { nom: "Muscat", prix: 5 },
      { nom: "Porto", prix: 5 },
      { nom: "Campari", prix: 5 },
      { nom: "Gin", prix: 5 },
      { nom: "Whisky Ballantine’s", prix: 6 },
      { nom: "Martini gin", prix: 8 },
      { nom: "Whisky Jack Daniel’s ou Cardhu", prix: 8 },
      { nom: "Coupe de champagne", prix: 8 },
    ],
  },
  {
    titre: "Cocktails",
    lignes: [
      { nom: "Cocktail de la Tour", detail: "Champagne, Cointreau, crème de cassis, framboise fraîche", prix: 8.5 },
      { nom: "Americano", detail: "Gin, Martini blanc et rouge, Campari", prix: 8.5 },
      { nom: "Apérol spritz", detail: "Prosecco, Apérol, eau gazeuse", prix: 8.5 },
      { nom: "Cocktail de la Tour sans alcool", detail: "Grenadine, jus d’orange, d’ananas et de pomme", prix: 8 },
    ],
  },
  {
    titre: "Bières",
    lignes: [
      { nom: "Bock pression", prix: 3 },
      { nom: "Pression blonde Alaryk", prix: 4 },
      { nom: "Pression spéciale Alaryk", prix: 4.5 },
      { nom: "Panaché", prix: 4 },
      { nom: "Monaco", prix: 4 },
      { nom: "Heineken bouteille", prix: 5 },
      { nom: "Picon bière", prix: 5 },
      { nom: "Pression blonde 50 cl", prix: 8 },
      { nom: "Pression rousse 50 cl", prix: 9.5 },
    ],
  },
  {
    titre: "Sans alcool",
    lignes: [
      { nom: "Sirop", prix: 3 },
      { nom: "Diabolo", prix: 3.5 },
      { nom: "Coca-Cola, Coca zéro", prix: 4 },
      { nom: "Orangina, Ice Tea, Perrier", prix: 4 },
      { nom: "Jus de fruit", prix: 4 },
      { nom: "Bière sans alcool", prix: 4.5 },
    ],
  },
  {
    titre: "Eaux",
    lignes: [
      { nom: "Vittel 50 cl", prix: 4.5 },
      { nom: "Vittel 1 l", prix: 5.5 },
      { nom: "San Pellegrino 50 cl", prix: 4.5 },
      { nom: "San Pellegrino 1 l", prix: 5.5 },
    ],
  },
  {
    titre: "Digestifs",
    lignes: [
      { nom: "Get", prix: 8 },
      { nom: "Cognac, calvados, armagnac", prix: 8 },
      { nom: "Menteuse, Croqueuse, Pulpeuse", prix: 8 },
    ],
  },
  {
    titre: "Boissons chaudes",
    lignes: [
      { nom: "Café, décaféiné, café allongé", prix: 2 },
      { nom: "Noisette", prix: 2.2 },
      { nom: "Café crème", prix: 3 },
      { nom: "Café double", prix: 4 },
      { nom: "Café arrosé", prix: 6 },
      { nom: "Thé ou infusion bio", prix: 5 },
      { nom: "Chocolat chaud", prix: 5 },
    ],
  },
];

export const PICHETS = {
  nom: "Pays d’Hérault IGP — rouge, blanc ou rosé",
  formats: [
    { contenance: "25 cl", prix: 6.5 },
    { contenance: "50 cl", prix: 9 },
    { contenance: "75 cl", prix: 15 },
  ],
};

export type Vin = { nom: string; domaine?: string; mention?: string; cepages: string; notes?: string; prix: number; prix50?: number };
export type Appellation = { nom: string; vins: Vin[] };

export const VINS: { couleur: string; appellations: Appellation[] }[] = [
  {
    couleur: "Rouges",
    appellations: [
      {
        nom: "Corbières",
        vins: [
          { nom: "Cuvée Classique", domaine: "Domaine Ollieux Romanis", cepages: "Carignan, grenache, syrah, cinsault", notes: "Fruit de garrigue, ample et fruité", prix: 30 },
          { nom: "Le Prieuré", domaine: "Château Vaugelas", cepages: "Syrah, grenache, mourvèdre, carignan", notes: "Élevé en fût de chêne, soyeux, fruits noirs, épicé et boisé", prix: 28 },
          { nom: "Le Pompadour", domaine: "Castelmaure", mention: "AOP", cepages: "Syrah, grenache, carignan", notes: "Fruits rouges, boisé subtil", prix: 27 },
        ],
      },
      {
        nom: "Faugères",
        vins: [{ nom: "Vallongue", domaine: "Les Estanilles", mention: "AOP", cepages: "Syrah, grenache, carignan, mourvèdre", notes: "Harmonieux, complexe, riche", prix: 28 }],
      },
      {
        nom: "Pic Saint-Loup",
        vins: [
          { nom: "La Meute", mention: "AOP", cepages: "Grenache", notes: "Rond et équilibré", prix: 26 },
          { nom: "Pleine Lune", domaine: "Grand Terroir", cepages: "Grenache, syrah", notes: "Torrent de fruits, finale de mûres sauvages, soyeux et gourmand", prix: 30 },
        ],
      },
      {
        nom: "Côtes de Thongue",
        vins: [
          { nom: "L’Excellence", domaine: "Domaine Saint-Georges d’Ibry", cepages: "Merlot, syrah, cabernet-sauvignon", notes: "Élégant et équilibré", prix: 26, prix50: 20 },
          { nom: "L’Âme des Pins", cepages: "Cabernet-sauvignon, merlot", notes: "Épices, réglisse douce et fruits confits, boisé, chaleureux", prix: 28 },
          { nom: "Équilibre", domaine: "Domaine de l’Arjolle", cepages: "Syrah", notes: "Bouche ronde et fruitée", prix: 25 },
          { nom: "Équinoxe", domaine: "Domaine de l’Arjolle", cepages: "Cabernet, syrah", notes: "Boisé, caramel au beurre salé, vanille", prix: 32 },
        ],
      },
      {
        nom: "La Clape",
        vins: [{ nom: "La Côte", domaine: "Domaine La Négly", cepages: "Merlot, syrah, cabernet", notes: "Cassis, riche et charnu", prix: 27 }],
      },
      {
        nom: "Saint-Chinian",
        vins: [
          { nom: "La Grange des Combes", domaine: "Roquebrun", mention: "AOC", cepages: "Syrah, grenache, mourvèdre", notes: "Nez riche et puissant, cerises confites", prix: 29 },
          { nom: "Les Orchis", domaine: "Mazet", mention: "AOC", cepages: "Grenache, carignan", notes: "Élevé en amphore, violette, fruits rouges, élégant", prix: 28 },
          { nom: "Vieilles Vignes", domaine: "Cazal Viel", cepages: "Syrah, grenache, mourvèdre", notes: "Fruits des bois, rond et velouté", prix: 31 },
        ],
      },
      {
        nom: "Pays d’Oc",
        vins: [
          { nom: "Baccalarius", domaine: "Domaine Bachellery", mention: "IGP", cepages: "Grenache noir", notes: "Fruits rouges, notes toastées, élevé en fût de chêne", prix: 29 },
          { nom: "Carménère", domaine: "Château Mus", mention: "IGP", cepages: "Carménère", notes: "Floral et fruité, finale poivre, framboise et noisette", prix: 26 },
          { nom: "Domaine de la Cavalerie", cepages: "Merlot, syrah", notes: "Puissant, vanillé, finale fraîche", prix: 24 },
        ],
      },
      {
        nom: "Minervois",
        vins: [
          { nom: "L’Instant si rare", domaine: "Cave Pouzols Mailhac", cepages: "Syrah", notes: "Épicé et puissant, ample, généreux", prix: 28 },
          { nom: "Marie-Thérèse", domaine: "Domaine Baroubio", mention: "AOP", cepages: "Syrah, grenache", notes: "Pain grillé, épices, truffe, tanins fermes", prix: 29 },
        ],
      },
      {
        nom: "Terrasses du Larzac",
        vins: [{ nom: "L’Estagnol", domaine: "Domaine L’Estagnol", cepages: "Syrah, grenache, cinsault, mourvèdre", notes: "Gelée de mûres, épicé et vanillé, cerises griottes", prix: 24 }],
      },
    ],
  },
  {
    couleur: "Blancs",
    appellations: [
      {
        nom: "Côtes de Thongue",
        vins: [
          { nom: "L’Excellence", domaine: "Domaine Saint-Georges d’Ibry", mention: "IGP", cepages: "Chardonnay, sauvignon, viognier, muscat", notes: "Élégant et complexe", prix: 26, prix50: 20 },
          { nom: "Chemins partagés", domaine: "Closerie d’Ibry", cepages: "Viognier, chardonnay", notes: "Élevé en barrique", prix: 26 },
        ],
      },
      {
        nom: "Côtes de Gascogne",
        vins: [{ nom: "N°4", domaine: "Domaine Uby", cepages: "Gros et petit manseng", notes: "Miel d’acacia, finale gourmande et douce", prix: 24 }],
      },
      {
        nom: "La Clape",
        vins: [{ nom: "L’Écume", domaine: "Château La Négly", mention: "AOP", cepages: "Bourboulenc, clairette, roussanne", notes: "Robe brillante, arômes exotiques", prix: 28 }],
      },
      {
        nom: "Saint-Chinian",
        vins: [{ nom: "Domaine de Fontanche", mention: "AOP", cepages: "Grenache blanc, roussanne", notes: "Fruits à chair blanche, fin de bouche grasse", prix: 25 }],
      },
      {
        nom: "Coteaux d’Ensérune",
        vins: [{ nom: "Le Puech Auriol", domaine: "Domaine Vila Voltaire", mention: "IGP", cepages: "Chardonnay, carignan blanc", notes: "Fruits secs, épices, bouche ample", prix: 23 }],
      },
      {
        nom: "Pays d’Oc",
        vins: [
          { nom: "Chardonnay", domaine: "Domaine Bachellery", mention: "IGP", cepages: "Chardonnay", notes: "Fruits exotiques, gingembre, frais et équilibré", prix: 24 },
          { nom: "Domaine Saint-Jean de la Cavalerie", mention: "IGP", cepages: "Chardonnay", notes: "Boisé, vanille, caramel au beurre salé, ananas", prix: 24 },
          { nom: "Les Pépites", domaine: "Lou Colombier", mention: "IGP", cepages: "Chardonnay", notes: "Douze mois en barrique, pulpeux et vanillé", prix: 25 },
          { nom: "Viognier", domaine: "Château Mus", mention: "IGP", cepages: "Viognier", notes: "Pêche de vigne, poire et ananas, frais et gourmand", prix: 24 },
          { nom: "Père et Fils", domaine: "Laurent Miquel", cepages: "Chardonnay, viognier", notes: "Ananas, abricot, fleurs blanches, rond", prix: 24 },
          { nom: "Le Romarin", domaine: "Cave d’Argeliers", cepages: "Viognier", notes: "Fruité et frais, poire et abricot", prix: 24 },
          { nom: "Le Jardin", domaine: "Domaine Bonfils", cepages: "Chardonnay", notes: "Ample, agrumes, fruits secs et vanille", prix: 28 },
        ],
      },
    ],
  },
  {
    couleur: "Rosés",
    appellations: [
      {
        nom: "Coteaux d’Ensérune",
        vins: [{ nom: "Puech Auriol", domaine: "Domaine Vila Voltaire", mention: "IGP", cepages: "Aramon, cinsault", notes: "Rosé gris vif et fruité, grenade, cerise burlat", prix: 23 }],
      },
      {
        nom: "Saint-Chinian",
        vins: [
          { nom: "Raoul ma Poule", mention: "IGP", cepages: "Cinsault", notes: "Atypique, frais et fruité", prix: 24 },
          { nom: "1937 Hommage", mention: "AOP", cepages: "Grenache, cinsault, mourvèdre", notes: "Rond, agrumes, finale longue", prix: 25 },
        ],
      },
      {
        nom: "La Clape",
        vins: [{ nom: "L’Écume", domaine: "Château La Négly", mention: "AOP", cepages: "Cinsault, grenache, syrah", notes: "Fruits rouges, gourmand et aérien", prix: 27 }],
      },
      {
        nom: "Côtes de Thongue",
        vins: [{ nom: "L’Excellence", domaine: "Domaine Saint-Georges d’Ibry", cepages: "Syrah, grenache, cinsault", notes: "Vif, brillant et aromatique", prix: 26, prix50: 19 }],
      },
      {
        nom: "Pic Saint-Loup",
        vins: [{ nom: "La Meute", mention: "AOP", cepages: "Cinsault, syrah", notes: "Rosé d’hiver, finesse et longueur", prix: 25 }],
      },
    ],
  },
  {
    couleur: "Vins prestigieux",
    appellations: [
      {
        nom: "Blancs",
        vins: [
          { nom: "La Falaise 2023", domaine: "Domaine La Négly", mention: "IGP", cepages: "Marsanne, chardonnay", notes: "Puissant et généreux, note de pistache", prix: 43 },
          { nom: "La Vérité 2022", domaine: "Laurent Miquel", cepages: "Viognier", notes: "Confiture d’abricot, note coco-vanille", prix: 42 },
        ],
      },
      {
        nom: "Rouges",
        vins: [
          { nom: "Cuvée Mariane 2021", domaine: "Côtes de Thongue", cepages: "Syrah, merlot", notes: "Élevé dix-huit mois en amphore", prix: 59 },
          { nom: "La Faute 2021", domaine: "Saint-Chinian", mention: "AOP", cepages: "Syrah, vieux grenaches", notes: "Truffe, menthe-réglisse, cacao", prix: 45 },
        ],
      },
    ],
  },
  {
    couleur: "Champagnes",
    appellations: [
      {
        nom: "",
        vins: [
          { nom: "Brut", domaine: "Joël Falmet", cepages: "", prix: 57 },
          { nom: "Blanc de blancs", domaine: "Joseph Perrier", cepages: "Chardonnay", prix: 72 },
          { nom: "Brut Collection 245", domaine: "Louis Roederer", cepages: "", prix: 120 },
        ],
      },
    ],
  },
];

export const VIN_AU_VERRE = { nom: "Vin au verre, sélection du chef", prix: 5 };

export function prix(euros: number): string {
  return euros.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(euros) ? 0 : 2, maximumFractionDigits: 2 }) + " €";
}
