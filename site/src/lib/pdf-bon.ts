import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { formaterEurosSimple } from "@/lib/montant";
import { dateLongue } from "@/lib/dates";
import { MAISON } from "@/lib/maison";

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
const NUIT = rgb(0x33 / 255, 0x37 / 255, 0x3d / 255);
const ANTHRACITE = rgb(0x40 / 255, 0x40 / 255, 0x3f / 255);
const CUIVRE = rgb(0xb4 / 255, 0x7c / 255, 0x51 / 255);
const CUIVRE_FONCE = rgb(0x8a / 255, 0x5a / 255, 0x36 / 255);
const OR = rgb(0xc9 / 255, 0xa0 / 255, 0x37 / 255);
const CREME = rgb(0xf6 / 255, 0xf1 / 255, 0xec / 255);
const GRIS = rgb(0x6b / 255, 0x6b / 255, 0x6b / 255);
const BLANC = rgb(1, 1, 1);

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

  // --- Bandeau de la maison ---
  page.drawRectangle({ x: 0, y: H - 170, width: L, height: 170, color: NUIT });
  centrer(page, "La Tour", italique, 54, H - 95, OR);
  centrer(page, "RESTAURANT  ·  MONTADY", helv, 10, H - 122, BLANC, 3);
  page.drawLine({ start: { x: L / 2 - 24, y: H - 140 }, end: { x: L / 2 + 24, y: H - 140 }, thickness: 0.8, color: OR });

  // --- Le cadeau ---
  // Mise en page descendante, de haut en bas ; le bloc du code est posé à
  // hauteur fixe, le message est limité pour ne jamais le chevaucher.
  let y = H - 225;
  centrer(page, "CARTE CADEAU", helv, 11, y, CUIVRE_FONCE, 3.2);
  y -= 62;
  centrer(page, formaterEurosSimple(bon.montantCentimes), helvGras, 56, y, ANTHRACITE);

  const pour = bon.beneficiaireNom ? nettoyer(bon.beneficiaireNom, italique) : "";
  const de = bon.acheteurNom ? nettoyer(bon.acheteurNom, italique) : "";
  if (pour) {
    y -= 50;
    centrer(page, `Pour ${pour}`, italique, 26, y, ANTHRACITE);
  }
  if (de) {
    y -= pour ? 26 : 44;
    centrer(page, pour ? `de la part de ${de}` : `Offert par ${de}`, italique, 16, y, GRIS);
  }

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

  const qrPng = await QRCode.toBuffer(bon.urlValidation, { errorCorrectionLevel: "M", margin: 1, width: 360, color: { dark: "#33373d", light: "#ffffff" } });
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
