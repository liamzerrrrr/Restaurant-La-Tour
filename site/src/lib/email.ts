import "server-only";
import { env } from "@/lib/env";
import { MAISON } from "@/lib/maison";
import { formaterEuros } from "@/lib/montant";
import { dateLongue } from "@/lib/dates";

type Destinataire = { email: string; nom?: string | null };
type PieceJointe = { nom: string; contenu: Uint8Array };

/** Envoi par l'API transactionnelle de Brevo. Lève une erreur si Brevo refuse. */
export async function envoyerEmail(options: {
  a: Destinataire[];
  sujet: string;
  html: string;
  repondreA?: string;
  piecesJointes?: PieceJointe[];
}) {
  const reponse = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.brevoApiKey(), "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: MAISON.nom, email: env.emailExpediteur() },
      to: options.a.map((d) => ({ email: d.email, ...(d.nom ? { name: d.nom } : {}) })),
      ...(options.repondreA ? { replyTo: { email: options.repondreA } } : {}),
      subject: options.sujet,
      htmlContent: options.html,
      ...(options.piecesJointes?.length
        ? { attachment: options.piecesJointes.map((p) => ({ name: p.nom, content: Buffer.from(p.contenu).toString("base64") })) }
        : {}),
    }),
  });
  if (!reponse.ok) {
    throw new Error(`Brevo a refusé l'envoi (${reponse.status}) : ${await reponse.text()}`);
  }
}

// ---------------------------------------------------------------------------
//  Modèles d'e-mails
// ---------------------------------------------------------------------------

const echapper = (t: string) =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function gabarit(contenu: string): string {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f6f1ec;font-family:'Century Gothic',Futura,Helvetica,Arial,sans-serif;color:#40403f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1ec;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff">
<tr><td style="background:#33373d;padding:28px;text-align:center">
<div style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:34px;color:#c9a037">La Tour</div>
<div style="font-size:11px;letter-spacing:4px;color:#ffffff;margin-top:6px">RESTAURANT · MONTADY</div></td></tr>
<tr><td style="padding:32px 32px 8px;font-size:15px;line-height:1.6">${contenu}</td></tr>
<tr><td style="padding:24px 32px 32px;font-size:12px;color:#6b6b6b;border-top:1px solid #e4ddd5">
${MAISON.nom} · ${MAISON.adresse}, ${MAISON.ville}<br>Réservation : <a href="tel:${MAISON.telephoneLien}" style="color:#8a5a36">${MAISON.telephone}</a></td></tr>
</table></td></tr></table></body></html>`;
}

export type InfosBon = {
  code: string;
  montantCentimes: number;
  beneficiaireNom: string | null;
  acheteurNom: string | null;
  expireLe: string;
  dateEnvoi: string | null;
};

/** Le bon, remis à celui qui le détient (acheteur ou bénéficiaire). */
export function emailRemise(bon: InfosBon, pour: "acheteur" | "beneficiaire") {
  const montant = formaterEuros(bon.montantCentimes);
  const de = bon.acheteurNom ? echapper(bon.acheteurNom) : null;
  const intro =
    pour === "beneficiaire"
      ? `<p>Bonjour${bon.beneficiaireNom ? " " + echapper(bon.beneficiaireNom) : ""},</p><p>${de ?? "Quelqu’un qui vous veut du bien"} vous offre un repas au Restaurant La Tour, à Montady : une carte cadeau de <strong>${montant}</strong>.</p>`
      : `<p>Bonjour${de ? " " + de : ""},</p><p>Merci pour votre achat. Voici votre carte cadeau de <strong>${montant}</strong>, prête à être imprimée ou transférée.</p>`;
  return {
    sujet: pour === "beneficiaire" ? `${de ?? "On"} vous offre un repas à La Tour` : `Votre carte cadeau La Tour de ${montant}`,
    html: gabarit(`${intro}
<p style="margin:24px 0;padding:16px;border:1px solid #b47c51;text-align:center">
<span style="font-size:11px;letter-spacing:3px;color:#8a5a36">CODE DU BON</span><br>
<span style="font-family:'Courier New',monospace;font-size:24px;font-weight:bold;letter-spacing:2px">${bon.code}</span><br>
<span style="font-size:13px">Valable jusqu’au ${dateLongue(bon.expireLe)}</span></p>
<p>Le bon est joint à cet e-mail en PDF. Pour en profiter, réservez votre table au <a href="tel:${MAISON.telephoneLien}" style="color:#8a5a36">${MAISON.telephone}</a>, puis présentez-le en fin de repas, imprimé ou sur votre téléphone.</p>
<p style="font-size:13px;color:#6b6b6b">Utilisable en une seule fois, sur toute la carte, boissons comprises. Ni rendu de monnaie, ni remboursement.</p>`),
  };
}

/** Pour l'acheteur, quand le bon part au bénéficiaire à une date choisie. */
export function emailConfirmationAchat(bon: InfosBon) {
  const montant = formaterEuros(bon.montantCentimes);
  const qui = bon.beneficiaireNom ? echapper(bon.beneficiaireNom) : "le destinataire";
  const quand = bon.dateEnvoi ? `le ${dateLongue(bon.dateEnvoi)}` : "aujourd’hui";
  return {
    sujet: `Votre carte cadeau pour ${bon.beneficiaireNom ?? "votre proche"} est bien enregistrée`,
    html: gabarit(`<p>Bonjour${bon.acheteurNom ? " " + echapper(bon.acheteurNom) : ""},</p>
<p>Merci pour votre achat. Votre carte cadeau de <strong>${montant}</strong> sera envoyée à ${qui} par e-mail ${quand}, dans la matinée.</p>
<p>Vous en trouverez une copie en pièce jointe : gardez-la au cas où le message n’arriverait pas.</p>`),
  };
}

/** Signalement d'une vente aux gérants. */
export function emailVenteGerants(bon: InfosBon) {
  return {
    sujet: `Carte cadeau vendue en ligne : ${formaterEuros(bon.montantCentimes)}`,
    html: gabarit(`<p>Une carte cadeau vient d’être payée en ligne.</p>
<p><strong>${formaterEuros(bon.montantCentimes)}</strong> · code ${bon.code}<br>
Acheteur : ${bon.acheteurNom ? echapper(bon.acheteurNom) : "—"}<br>
Bénéficiaire : ${bon.beneficiaireNom ? echapper(bon.beneficiaireNom) : "—"}<br>
Valable jusqu’au ${dateLongue(bon.expireLe)}</p>`),
  };
}

// ---------------------------------------------------------------------------
//  Comptes de l'équipe
// ---------------------------------------------------------------------------

const bouton = (lien: string, texte: string) =>
  `<p style="margin:28px 0;text-align:center"><a href="${lien}" style="display:inline-block;background:#b47c51;color:#ffffff;text-decoration:none;padding:14px 28px;font-size:14px;letter-spacing:2px;text-transform:uppercase">${texte}</a></p>`;

export function emailInvitation(nom: string, invitePar: string, lien: string) {
  return {
    sujet: "Votre accès à l’espace équipe La Tour",
    html: gabarit(`<p>Bonjour ${echapper(nom)},</p>
<p>${echapper(invitePar)} vous donne accès à l’espace équipe du restaurant : validation des cartes cadeaux en salle et registre des bons.</p>
<p>Choisissez votre mot de passe pour activer votre compte :</p>
${bouton(lien, "Activer mon compte")}
<p style="font-size:13px;color:#6b6b6b">Ce lien est personnel et expire dans 24 heures. Si vous n’attendiez pas cet e-mail, ignorez-le.</p>`),
  };
}

export function emailMotDePasse(lien: string) {
  return {
    sujet: "Nouveau mot de passe — espace équipe La Tour",
    html: gabarit(`<p>Bonjour,</p>
<p>Vous avez demandé à changer le mot de passe de votre accès à l’espace équipe.</p>
${bouton(lien, "Choisir un mot de passe")}
<p style="font-size:13px;color:#6b6b6b">Ce lien expire dans une heure. Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail : rien ne change.</p>`),
  };
}
