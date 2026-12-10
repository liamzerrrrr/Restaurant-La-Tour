import { z } from "zod";
import { eurosVersCentimes } from "@/lib/montant";
import { ajouterJours } from "@/lib/dates";

/**
 * Ce que le formulaire Offrir envoie au serveur. Le serveur revalide tout :
 * le navigateur peut être trafiqué, la base et Stripe ne doivent rien recevoir
 * d'incohérent.
 */
export function schemaOffre(bornes: { minEuros: number; maxEuros: number; aujourdhui: string }) {
  const texte = (max: number) =>
    z
      .string()
      .trim()
      .max(max, `${max} caractères au plus.`)
      .nullish()
      .transform((v) => (v ? v : null));

  return z
    .object({
      montant: z
        .string({ error: "Indiquez un montant." })
        .transform((v, ctx) => {
          const centimes = eurosVersCentimes(v);
          if (centimes === null) {
            ctx.addIssue({ code: "custom", message: "Montant invalide." });
            return z.NEVER;
          }
          return centimes;
        })
        .refine((c) => c >= bornes.minEuros * 100 && c <= bornes.maxEuros * 100, {
          message: `Choisissez un montant entre ${bornes.minEuros} € et ${bornes.maxEuros} €.`,
        }),
      acheteurNom: z.string({ error: "Indiquez votre nom." }).trim().min(2, "Indiquez votre nom.").max(80),
      acheteurEmail: z.string({ error: "Adresse e-mail invalide." }).trim().toLowerCase().email("Adresse e-mail invalide.").max(200),
      beneficiaireNom: texte(80),
      message: texte(200),
      envoyerA: z.enum(["acheteur", "beneficiaire"], { error: "Choisissez à qui envoyer la carte." }),
      beneficiaireEmail: z
        .string()
        .trim()
        .toLowerCase()
        .max(200)
        .transform((v) => (v === "" ? null : v))
        .nullable()
        .optional(),
      dateEnvoi: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .nullable()
        .optional(),
      conditions: z.literal(true, { error: "Acceptez les conditions de vente pour continuer." }),
    })
    .superRefine((o, ctx) => {
      if (o.envoyerA !== "beneficiaire") return;
      if (!o.beneficiaireEmail || !z.email().safeParse(o.beneficiaireEmail).success) {
        ctx.addIssue({ code: "custom", path: ["beneficiaireEmail"], message: "Adresse e-mail du destinataire invalide." });
      }
      if (!o.beneficiaireNom) {
        ctx.addIssue({ code: "custom", path: ["beneficiaireNom"], message: "Indiquez le prénom du destinataire." });
      }
      const max = ajouterJours(bornes.aujourdhui, 365);
      if (!o.dateEnvoi || o.dateEnvoi < bornes.aujourdhui || o.dateEnvoi > max) {
        ctx.addIssue({ code: "custom", path: ["dateEnvoi"], message: "Choisissez une date d’envoi entre aujourd’hui et dans un an." });
      }
    });
}

export type Offre = z.output<ReturnType<typeof schemaOffre>>;
