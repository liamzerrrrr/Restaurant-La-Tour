import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { formaterEurosSimple } from "@/lib/montant";
import { dateLongue } from "@/lib/dates";
import { MAISON } from "@/lib/maison";
import { VISUEL_CARTE_JPEG_BASE64 } from "@/lib/visuel-carte";

export type DonneesBon = {
  code: string;
  montantCentimes: number;
  beneficiaireNom: string | null;
  acheteurNom: string | null;
  message: string | null;
  expireLe: string; // AAAA-MM-JJ
  urlValidation: string; // ouverte par le QR code, en salle
  urlConditions: string;
};

// Palette de la maison (voir globals.css).
const ANTHRACITE = rgb(0x2b / 255, 0x28 / 255, 0x25 / 255);
const CUIVRE = rgb(0xa8 / 255, 0x57 / 255, 0x36 / 255);
const CUIVRE_FONCE = rgb(0x8c / 255, 0x45 / 255, 0x28 / 255);
const OR = rgb(0xd5 / 255, 0xab / 255, 0x93 / 255);
const CREME = rgb(0xf0 / 255, 0xe3 / 255, 0xda / 255);
const GRIS = rgb(0x6b / 255, 0x63 / 255, 0x5c / 255);

/**
 * Les polices standard du PDF ne connaissent que l'alphabet latin occidental.
 * Un émoji ou un caractère exotique dans le message ferait échouer la
 * génération : on remplace les guillemets courbes et on retire le reste.
 */
function nettoyer(texte: string, police: PDFFont): string {
  const remplace = texte
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[  ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  let sortie = "";
  for (const caractere of remplace) {
    try {
      police.encodeText(caractere);
      sortie += caractere;
    } catch {
      // caractère hors de la police : ignoré
    }
  }
  return sortie.replace(/\s+/g, " ").trim();
}

function couperEnLignes(texte: string, police: PDFFont, taille: number, largeurMax: number): string[] {
  const mots = texte.split(" ");
  const lignes: string[] = [];
  let ligne = "";
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (police.widthOfTextAtSize(essai, taille) <= largeurMax) {
      ligne = essai;
    } else {
      if (ligne) lignes.push(ligne);
      ligne = mot;
    }
  }
  if (ligne) lignes.push(ligne);
  return lignes;
}

function centrer(page: PDFPage, texte: string, police: PDFFont, taille: number, y: number, couleur = ANTHRACITE, espacement = 0) {
  const largeur = police.widthOfTextAtSize(texte, taille) + espacement * Math.max(texte.length - 1, 0);
  const x = (page.getWidth() - largeur) / 2;
  if (!espacement) {
    page.drawText(texte, { x, y, size: taille, font: police, color: couleur });
    return;
  }
  // Interlettrage à la main : pdf-lib n'expose pas l'espacement des caractères.
  let curseur = x;
  for (const c of texte) {
    page.drawText(c, { x: curseur, y, size: taille, font: police, color: couleur });
    curseur += police.widthOfTextAtSize(c, taille) + espacement;
  }
}

export async function genererPdfBon(bon: DonneesBon): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Carte cadeau ${bon.code} — ${MAISON.nom}`);
  pdf.setAuthor(MAISON.nom);
  pdf.setSubject("Carte cadeau");
  pdf.setLanguage("fr-FR");

  const page = pdf.addPage([595.28, 841.89]); // A4
  const L = page.getWidth();
  const H = page.getHeight();

  const helv = await pdf.embedFont(StandardFonts.Helvetica);
  const helvGras = await pdf.embedFont(StandardFonts.HelveticaBold);
  const italique = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const mono = await pdf.embedFont(StandardFonts.CourierBold);

  const romain = await pdf.embedFont(StandardFonts.TimesRoman);

  // --- Le visuel de la carte, montant et noms dans la zone vide à droite ---
  const visuel = await pdf.embedJpg(Buffer.from(VISUEL_CARTE_JPEG_BASE64, "base64"));
  const lv = L - 80;
  const hv = (lv * visuel.height) / visuel.width;
  const yv = H - 40 - hv;
  page.drawImage(visuel, { x: 40, y: yv, width: lv, height: hv });

  const cx = 40 + lv * 0.735; // centre de la zone vide
  const aDroite = (texte: string, police: PDFFont, taille: number, yt: number, couleur: ReturnType<typeof rgb>) => {
    const largeurMax = lv * 0.42;
    let t = taille;
    while (t > 8 && police.widthOfTextAtSize(texte, t) > largeurMax) t -= 1;
    page.drawText(texte, { x: cx - police.widthOfTextAtSize(texte, t) / 2, y: yt, size: t, font: police, color: couleur });
  };
  const milieu = yv + hv * 0.52;
  aDroite(formaterEurosSimple(bon.montantCentimes), romain, 46, milieu, CREME);

  const pour = bon.beneficiaireNom ? nettoyer(bon.beneficiaireNom, italique) : "";
  const de = bon.acheteurNom ? nettoyer(bon.acheteurNom, italique) : "";
  if (pour) aDroite(`Pour ${pour}`, italique, 20, milieu - 34, CREME);
  if (de) aDroite(pour ? `de la part de ${de}` : `Offert par ${de}`, italique, 14, milieu - (pour ? 56 : 34), OR);

  const y = yv - 6;

  const HAUT_BLOC_CODE = 335;
  const message = bon.message ? nettoyer(bon.message, italique) : "";
  if (message) {
    const place = y - 22 - (HAUT_BLOC_CODE + 22); // hauteur disponible au-dessus du code
    const maxLignes = Math.max(1, Math.min(4, Math.floor((place - 24) / 19)));
    let lignes = couperEnLignes(`« ${message} »`, italique, 14, L - 200);
    if (lignes.length > maxLignes) {
      lignes = lignes.slice(0, maxLignes);
      lignes[maxLignes - 1] = lignes[maxLignes - 1].replace(/\s+\S*$/, "") + "... »";
    }
    const hauteur = lignes.length * 19 + 24;
    const haut = y - 22;
    page.drawRectangle({ x: 80, y: haut - hauteur, width: L - 160, height: hauteur, color: CREME });
    let yl = haut - 26;
    for (const l of lignes) {
      centrer(page, l, italique, 14, yl, ANTHRACITE);
      yl -= 19;
    }
  }

  // --- Code et QR code ---
  const bas = HAUT_BLOC_CODE - 140;
  page.drawRectangle({ x: 60, y: bas, width: L - 120, height: 140, borderColor: CUIVRE, borderWidth: 1 });
  page.drawText("CODE DU BON", { x: 84, y: bas + 110, size: 9.5, font: helv, color: CUIVRE_FONCE });
  page.drawText(bon.code, { x: 84, y: bas + 72, size: 30, font: mono, color: ANTHRACITE });
  page.drawText(`Valable jusqu'au ${dateLongue(bon.expireLe)}`, { x: 84, y: bas + 44, size: 12, font: helvGras, color: ANTHRACITE });
  page.drawText("Utilisable une seule fois, sur toute la carte, boissons comprises.", {
    x: 84, y: bas + 26, size: 9.5, font: helv, color: GRIS,
  });
  page.drawText("Ni rendu de monnaie, ni remboursement.", { x: 84, y: bas + 12, size: 9.5, font: helv, color: GRIS });

  const qrPng = await QRCode.toBuffer(bon.urlValidation, { errorCorrectionLevel: "M", margin: 1, width: 360, color: { dark: "#22201d", light: "#ffffff" } });
  const qr = await pdf.embedPng(qrPng);
  page.drawImage(qr, { x: L - 60 - 20 - 108, y: bas + 16, width: 108, height: 108 });

  // --- Mode d'emploi ---
  centrer(page, "Réservez votre table et présentez ce bon, imprimé ou sur votre téléphone.", helv, 11.5, 158, ANTHRACITE);
  centrer(page, `Réservation : ${MAISON.telephone}`, helvGras, 13, 136, CUIVRE_FONCE);

  // --- Pied ---
  page.drawLine({ start: { x: 60, y: 92 }, end: { x: L - 60, y: 92 }, thickness: 0.5, color: CUIVRE });
  centrer(page, `${MAISON.nom}  ·  ${MAISON.adresse}  ·  ${MAISON.ville}`, helv, 9, 72, GRIS);
  centrer(page, `Conditions d'utilisation : ${bon.urlConditions.replace(/^https?:\/\//, "")}`, helv, 8.5, 56, GRIS);

  return pdf.save();
}
