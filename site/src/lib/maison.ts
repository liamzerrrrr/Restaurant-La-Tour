/** La maison : coordonnées, horaires et mentions, relevées sur latourdemontady.com (décembre 2026). */
export const MAISON = {
  nom: "Restaurant La Tour",
  adresse: "4, rue Marcelle Huc et Résistants",
  ville: "34310 Montady",
  telephone: "04 67 90 50 73",
  telephoneLien: "+33467905073",
  email: "tony.mattu0017@orange.fr",
  chef: "Tony Mattu",
  siteActuel: "https://latourdemontady.com",
  itineraire: "https://www.google.com/maps/search/?api=1&query=Restaurant+La+Tour+4+rue+Marcelle+Huc+34310+Montady",
  reseaux: {
    instagram: "https://www.instagram.com/restaurant_latourmontady/",
    facebook: "https://www.facebook.com/p/Restaurant-de-la-tour-montady-100043754966286/",
    tripadvisor: "https://www.tripadvisor.com/Restaurant_Review-g3348725-d4561445-Reviews-Restaurant_de_la_Tour-Montady_Herault_Occitanie.html",
  },
  societe: {
    raison: "Restaurant de La Tour",
    forme: "SARL au capital de 5 000 €",
    rcs: "RCS Béziers",
    siret: "877 930 206 00017",
    tva: "FR70877930206",
    directeur: "Tony Mattu",
  },
} as const;

/** Horaires affichés. Les créneaux réservables en ligne, eux, sont réglés dans l'espace équipe. */
export const HORAIRES = {
  bar: "Dès 9 h 30 le matin et à partir de 18 h le soir",
  midi: "Service de 12 h à 13 h 15 (dernières commandes)",
  soir: "Service de 19 h 15 à 20 h 30 en hiver, 20 h 45 en été (dernières commandes)",
  fermeture: "Fermé le mercredi, le mardi soir et le dimanche soir",
  semaine: [
    { jour: "Lundi", midi: true, soir: true },
    { jour: "Mardi", midi: true, soir: false },
    { jour: "Mercredi", midi: false, soir: false },
    { jour: "Jeudi", midi: true, soir: true },
    { jour: "Vendredi", midi: true, soir: true },
    { jour: "Samedi", midi: true, soir: true },
    { jour: "Dimanche", midi: true, soir: false },
  ],
} as const;

/**
 * Réservation en ligne. Désactivée le 9/12/2026 à la demande de Tomy : les
 * réservations se prennent par téléphone. Repasser à true pour remettre tous
 * les boutons « Réserver » vers /reserver (le module reste en place).
 */
export const RESERVATION_EN_LIGNE = false;

/**
 * Encart « Foie gras de Noël » sur l'accueil. Repasser à false après les fêtes
 * (la page /foie-gras reste en place, fermée depuis l'espace équipe).
 */
export const FOIE_GRAS_ACCUEIL = true;
