import "server-only";
import { env } from "@/lib/env";
import { MAISON } from "@/lib/maison";
import { formaterEuros } from "@/lib/montant";
import { dateLongue } from "@/lib/dates";

type Destinataire = { email: string; nom?: string | null };
type PieceJointe = { nom: string; contenu: Uint8Array };

/** Envoi par l'API de Resend. Lève une erreur si Resend refuse. */
export async function envoyerEmail(options: {
  a: Destinataire[];
  sujet: string;
  html: string;
  repondreA?: string;
  piecesJointes?: PieceJointe[];
}) {
  const reponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.resendApiKey()}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: `${MAISON.nom} <${env.emailExpediteur()}>`,
      to: options.a.map((d) => (d.nom ? `${d.nom.replace(/[<>",]/g, "")} <${d.email}>` : d.email)),
      ...(options.repondreA ? { reply_to: options.repondreA } : {}),
      subject: options.sujet,
      html: options.html,
      ...(options.piecesJointes?.length
        ? { attachments: options.piecesJointes.map((p) => ({ filename: p.nom, content: Buffer.from(p.contenu).toString("base64") })) }
        : {}),
    }),
  });
  if (!reponse.ok) {
    throw new Error(`Resend a refusé l'envoi (${reponse.status}) : ${await reponse.text()}`);
  }
}

// ---------------------------------------------------------------------------
//  Modèles d'e-mails
// ---------------------------------------------------------------------------

const echapper = (t: string) =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function gabarit(contenu: string): string {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f0e3da;font-family:Inter,Helvetica,Arial,sans-serif;color:#2b2825">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f0e3da;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#faf4ef">
<tr><td style="background:#22201d;padding:28px;text-align:center">
<img src="${env.siteUrl()}/images/logo/la-tour-logo-creme-email.png" width="240" height="56" alt="Restaurant La Tour" style="display:inline-block;width:240px;height:auto;border:0">
<div style="font-size:11px;letter-spacing:4px;color:#d5ab93;margin-top:10px">MONTADY</div></td></tr>
<tr><td style="padding:32px 32px 8px;font-size:15px;line-height:1.6">${contenu}</td></tr>
<tr><td style="padding:24px 32px 32px;font-size:12px;color:#6b6b6b;border-top:1px solid #d9c6b7">
${MAISON.nom} · ${MAISON.adresse}, ${MAISON.ville}<br>Réservation : <a href="tel:${MAISON.telephoneLien}" style="color:#8c4528">${MAISON.telephone}</a></td></tr>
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
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 0;background:#1d1a17"><tr><td>
<img src="${env.siteUrl()}/images/carte-cadeau.jpg" width="496" alt="Carte cadeau Restaurant La Tour" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:14px 16px;text-align:center;font-family:Georgia,'Times New Roman',serif;color:#f0e3da">
<span style="font-size:30px">${montant}</span>${bon.beneficiaireNom ? `<br><span style="font-style:italic;font-size:17px">Pour ${echapper(bon.beneficiaireNom)}</span>` : ""}${de ? `<br><span style="font-style:italic;font-size:14px;color:#d5ab93">de la part de ${de}</span>` : ""}</td></tr></table>
<p style="margin:0 0 24px;padding:16px;border:1px solid #a85736;border-top:0;text-align:center">
<span style="font-size:11px;letter-spacing:3px;color:#8c4528">CODE DU BON</span><br>
<span style="font-family:'Courier New',monospace;font-size:24px;font-weight:bold;letter-spacing:2px">${bon.code}</span><br>
<span style="font-size:13px">Valable jusqu’au ${dateLongue(bon.expireLe)}</span></p>
<p>Le bon est joint à cet e-mail en PDF. Pour en profiter, réservez votre table au <a href="tel:${MAISON.telephoneLien}" style="color:#8c4528">${MAISON.telephone}</a>, puis présentez-le en fin de repas, imprimé ou sur votre téléphone.</p>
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
  `<p style="margin:28px 0;text-align:center"><a href="${lien}" style="display:inline-block;background:#a85736;color:#ffffff;text-decoration:none;padding:14px 28px;font-size:14px;letter-spacing:2px;text-transform:uppercase">${texte}</a></p>`;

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

// ---------------------------------------------------------------------------
//  Contact
// ---------------------------------------------------------------------------

export function emailDemandeContact(d: { type: "message" | "devis"; nom: string; email: string; telephone: string; prestation: string; personnes: string; date: string; message: string }) {
  const lignes = [
    ["Nom", d.nom],
    ["E-mail", d.email],
    ["Téléphone", d.telephone],
    ...(d.type === "devis" ? [["Prestation", d.prestation], ["Personnes", d.personnes], ["Date prévue", d.date ? dateLongue(d.date) : ""]] : []),
  ].filter(([, v]) => v);
  return {
    sujet: d.type === "devis" ? `Demande de devis : ${d.prestation || "événement"}${d.personnes ? `, ${d.personnes} pers.` : ""}` : `Message de ${d.nom} (site)`,
    html: gabarit(`<p><strong>${d.type === "devis" ? "Nouvelle demande de devis" : "Nouveau message"}</strong> depuis le site.</p>
<table style="font-size:14px;border-collapse:collapse">${lignes.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#6b6b6b">${k}</td><td style="padding:4px 0">${echapper(v)}</td></tr>`).join("")}</table>
<p style="margin-top:20px;padding:16px;background:#f6f1ec;white-space:pre-wrap">${echapper(d.message)}</p>
<p style="font-size:13px;color:#6b6b6b">Répondez directement à cet e-mail pour écrire au client.</p>`),
  };
}

// ---------------------------------------------------------------------------
//  Réservations
// ---------------------------------------------------------------------------

type InfosResa = { nom: string; jour: string; heure: string; couverts: number; message: string | null };
const quand = (r: InfosResa) =>
  `${new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${r.jour}T12:00:00Z`))} à ${r.heure.slice(0, 5).replace(":", " h ")}`;
const recap = (r: InfosResa) =>
  `<p style="margin:24px 0;padding:20px;border:1px solid #a85736;text-align:center">
<span style="font-size:11px;letter-spacing:3px;color:#8c4528">VOTRE TABLE</span><br>
<span style="font-family:Georgia,serif;font-size:24px">${quand(r)}</span><br>
<span style="font-size:15px">${r.couverts} personne${r.couverts > 1 ? "s" : ""} · au nom de ${echapper(r.nom)}</span></p>`;

export function emailConfirmationResa(r: InfosResa, lien: string, modifiee: boolean) {
  return {
    sujet: modifiee ? `Réservation modifiée : ${quand(r)}` : `Votre table est réservée : ${quand(r)}`,
    html: gabarit(`<p>Bonjour ${echapper(r.nom)},</p>
<p>${modifiee ? "Votre réservation a bien été modifiée." : "Merci, votre réservation est confirmée. Nous avons hâte de vous recevoir."}</p>
${recap(r)}
${r.message ? `<p style="font-size:14px;color:#6b6b6b">Votre message : « ${echapper(r.message)} »</p>` : ""}
${bouton(lien, "Modifier ou annuler")}
<p style="font-size:13px;color:#6b6b6b">Un empêchement ? Prévenez-nous en un clic avec le bouton ci-dessus, ou appelez-nous au ${MAISON.telephone} : votre table pourra profiter à d’autres.</p>`),
  };
}

/** Alerte aux gérants : une réservation vient d'être annulée, les places sont libres. */
export function emailAnnulationGerants(
  r: InfosResa & { telephone: string; email: string | null; annulee_par: "client" | "restaurant" | null },
  lienAdmin: string,
) {
  const personnes = `${r.couverts} personne${r.couverts > 1 ? "s" : ""}`;
  const ligne = (k: string, v: string) => `<tr><td style="padding:4px 16px 4px 0;color:#6b6b6b">${k}</td><td>${v}</td></tr>`;
  return {
    sujet: `Réservation annulée : ${quand(r)}, ${personnes}`,
    html: gabarit(`<p>${r.annulee_par === "client" ? "Un client vient d’annuler sa réservation sur le site." : "Une réservation vient d’être annulée depuis l’espace équipe."}</p>
<p style="margin:24px 0;padding:20px;border:1px solid #a85736;text-align:center">
<span style="font-size:11px;letter-spacing:3px;color:#8c4528">TABLE LIBÉRÉE</span><br>
<span style="font-family:Georgia,serif;font-size:24px">${quand(r)}</span><br>
<span style="font-size:15px">${personnes} · au nom de ${echapper(r.nom)}</span></p>
<table style="font-size:14px;border-collapse:collapse">
${ligne("Téléphone", echapper(r.telephone))}
${r.email ? ligne("E-mail", echapper(r.email)) : ""}
</table>
<p>Ces places peuvent être proposées à d’autres clients.</p>
${bouton(lienAdmin, "Voir les réservations du jour")}`),
  };
}

export function emailRappelResa(r: InfosResa, lien: string) {
  return {
    sujet: `À demain ! Votre table à La Tour, ${r.heure.slice(0, 5).replace(":", " h ")}`,
    html: gabarit(`<p>Bonjour ${echapper(r.nom)},</p>
<p>Petit rappel : nous vous attendons demain.</p>
${recap(r)}
${bouton(lien, "Modifier ou annuler")}
<p style="font-size:13px;color:#6b6b6b">${MAISON.adresse}, ${MAISON.ville}. Pour un service de qualité, la dernière commande est prise à 13 h 15 le midi et à 20 h 30 le soir.</p>`),
  };
}

export function emailAvisResa(r: InfosResa, lienAvis: string) {
  return {
    sujet: "Merci pour votre visite à La Tour",
    html: gabarit(`<p>Bonjour ${echapper(r.nom)},</p>
<p>Merci d’être venus hier. Toute l’équipe espère que vous avez passé un bon moment.</p>
<p>Votre avis compte beaucoup pour un restaurant de village comme le nôtre : il aide d’autres gourmands à nous trouver. Avez-vous une minute pour le partager ?</p>
${bouton(lienAvis, "Donner mon avis sur Google")}
<p style="font-size:13px;color:#6b6b6b">Une remarque à nous faire directement ? Répondez simplement à cet e-mail ou appelez-nous au ${MAISON.telephone}.</p>`),
  };
}

// ---------------------------------------------------------------------------
//  Foie gras de Noël
// ---------------------------------------------------------------------------

type InfosCommande = {
  numero: number;
  retrait: string;
  nb_tradition: number;
  nb_truffe: number;
  total_euros: number;
  nom: string;
  telephone: string;
  email: string | null;
  message: string | null;
};
const jourRetrait = (c: InfosCommande) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${c.retrait}T12:00:00Z`));
const lignesCommande = (c: InfosCommande) =>
  [
    c.nb_tradition ? `${c.nb_tradition} × foie gras traditionnel (300 g)` : "",
    c.nb_truffe ? `${c.nb_truffe} × foie gras à la truffe (300 g)` : "",
  ]
    .filter(Boolean)
    .join("<br>");
const recapCommande = (c: InfosCommande) =>
  `<p style="margin:24px 0;padding:20px;border:1px solid #a85736;text-align:center">
<span style="font-size:11px;letter-spacing:3px;color:#8c4528">COMMANDE N° ${c.numero}</span><br>
<span style="font-size:15px;line-height:1.8">${lignesCommande(c)}</span><br>
<span style="font-family:Georgia,serif;font-size:26px">${c.total_euros} €</span><br>
<span style="font-size:13px;color:#6b6b6b">à régler au retrait</span></p>`;

export function emailConfirmationCommande(c: InfosCommande, lien: string) {
  return {
    sujet: `Votre foie gras de Noël est réservé : retrait le ${jourRetrait(c)}`,
    html: gabarit(`<p>Bonjour ${echapper(c.nom)},</p>
<p>Merci pour votre commande. Tony prépare votre foie gras de canard du Sud-Ouest, fait maison.</p>
${recapCommande(c)}
<p><strong>Retrait au restaurant le ${jourRetrait(c)}</strong>, aux heures d’ouverture, au ${MAISON.adresse}, ${MAISON.ville}. Le règlement se fait sur place.</p>
${bouton(lien, "Voir ma commande")}
<p style="font-size:13px;color:#6b6b6b">Un changement ou un empêchement ? Appelez-nous au <a href="tel:${MAISON.telephoneLien}" style="color:#8c4528">${MAISON.telephone}</a> en rappelant le numéro de commande.</p>`),
  };
}

export function emailCommandeGerants(c: InfosCommande, lienAdmin: string) {
  return {
    sujet: `Foie gras : commande n° ${c.numero}, retrait le ${jourRetrait(c)}`,
    html: gabarit(`<p>Nouvelle commande de foie gras sur le site.</p>
${recapCommande(c)}
<table style="font-size:14px;border-collapse:collapse">
<tr><td style="padding:4px 16px 4px 0;color:#6b6b6b">Client</td><td>${echapper(c.nom)}</td></tr>
<tr><td style="padding:4px 16px 4px 0;color:#6b6b6b">Téléphone</td><td>${echapper(c.telephone)}</td></tr>
${c.email ? `<tr><td style="padding:4px 16px 4px 0;color:#6b6b6b">E-mail</td><td>${echapper(c.email)}</td></tr>` : ""}
<tr><td style="padding:4px 16px 4px 0;color:#6b6b6b">Retrait</td><td>${jourRetrait(c)}</td></tr>
</table>
${c.message ? `<p style="margin-top:16px;padding:16px;background:#f6f1ec;white-space:pre-wrap">${echapper(c.message)}</p>` : ""}
${bouton(lienAdmin, "Voir les commandes")}`),
  };
}
