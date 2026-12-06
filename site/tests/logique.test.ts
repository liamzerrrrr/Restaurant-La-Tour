import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { eurosVersCentimes, formaterEurosSimple } from "@/lib/montant";
import { aujourdhuiParis, ajouterJours, dateCourte, dateLongue } from "@/lib/dates";
import { schemaOffre } from "@/lib/offre";
import { genererPdfBon } from "@/lib/pdf-bon";
import { emailRemise, emailVenteGerants } from "@/lib/email";

describe("montants", () => {
  it.each([
    ["80", 8000],
    ["71,80", 7180],
    ["71.8", 7180],
    [" 138 € ", 13800],
    ["30,5", 3050],
    [45, 4500],
  ])("« %s » vaut %i centimes", (saisie, attendu) => {
    expect(eurosVersCentimes(saisie)).toBe(attendu);
  });

  it.each(["", "abc", "-20", "12,345", "1e3", "80,", "100000"])("refuse « %s »", (saisie) => {
    expect(eurosVersCentimes(saisie)).toBeNull();
  });

  it("formate pour le PDF sans espace insécable", () => {
    expect(formaterEurosSimple(7180)).toBe("71,80 €");
  });
});

describe("dates", () => {
  it("suit l'heure de Paris, pas celle du serveur", () => {
    // 31 décembre 23 h 30 UTC = 1er janvier 0 h 30 à Paris
    expect(aujourdhuiParis(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });

  it("ajoute des jours en franchissant mois et années", () => {
    expect(ajouterJours("2026-12-25", 10)).toBe("2027-01-04");
    expect(ajouterJours("2027-03-28", 1)).toBe("2027-03-29"); // passage à l'heure d'été
  });

  it("écrit les dates à la française", () => {
    expect(dateLongue("2027-12-15")).toBe("15 décembre 2027");
    expect(dateCourte("2027-12-15")).toBe("15/12/2027");
  });
});

describe("formulaire Offrir", () => {
  const schema = schemaOffre({ minEuros: 30, maxEuros: 500, aujourdhui: "2026-12-15" });
  const base = {
    montant: "81,80",
    acheteurNom: "Paul Martin",
    acheteurEmail: " Paul@Exemple.FR ",
    beneficiaireNom: "Julie",
    message: "",
    envoyerA: "acheteur",
    conditions: true,
  };

  it("accepte une commande pour soi et normalise les champs", () => {
    const r = schema.safeParse(base);
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.montant).toBe(8180);
    expect(r.data.acheteurEmail).toBe("paul@exemple.fr");
    expect(r.data.message).toBeNull();
  });

  it("tolère les champs facultatifs absents", () => {
    const { beneficiaireNom, message, ...sans } = base;
    void beneficiaireNom;
    void message;
    expect(schema.safeParse(sans).success).toBe(true);
  });

  it.each([
    ["29,99", false],
    ["30", true],
    ["500", true],
    ["500,01", false],
  ])("montant %s accepté : %s", (montant, ok) => {
    expect(schema.safeParse({ ...base, montant }).success).toBe(ok);
  });

  it("exige les conditions de vente", () => {
    const r = schema.safeParse({ ...base, conditions: false });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toMatch(/conditions/);
  });

  it("limite le message à 200 caractères", () => {
    expect(schema.safeParse({ ...base, message: "a".repeat(201) }).success).toBe(false);
  });

  it("exige e-mail, prénom et date valides pour un envoi direct", () => {
    const r = schema.safeParse({ ...base, envoyerA: "beneficiaire", beneficiaireNom: "", beneficiaireEmail: "pas-un-email", dateEnvoi: "2026-12-14" });
    expect(r.success).toBe(false);
    const champs = r.error?.issues.map((i) => i.path[0]);
    expect(champs).toEqual(expect.arrayContaining(["beneficiaireEmail", "beneficiaireNom", "dateEnvoi"]));
  });

  it("accepte un envoi direct programmé pour Noël", () => {
    const r = schema.safeParse({ ...base, envoyerA: "beneficiaire", beneficiaireEmail: "julie@exemple.fr", dateEnvoi: "2026-12-24" });
    expect(r.success).toBe(true);
  });

  it("refuse une date d'envoi au-delà d'un an", () => {
    const r = schema.safeParse({ ...base, envoyerA: "beneficiaire", beneficiaireEmail: "julie@exemple.fr", dateEnvoi: "2027-12-16" });
    expect(r.success).toBe(false);
  });
});

describe("PDF du bon", () => {
  it("produit une page A4 même avec un message long et des émojis", async () => {
    const octets = await genererPdfBon({
      code: "LT-7KQ2-M9XA",
      montantCentimes: 13800,
      beneficiaireNom: "Julie",
      acheteurNom: "Paul",
      message: "Joyeux Noël 🎄 ! " + "Une très belle soirée à vous deux. ".repeat(12),
      expireLe: "2027-12-15",
      urlValidation: "https://offrir.latourdemontady.com/admin/valider?code=LT-7KQ2-M9XA",
      urlConditions: "https://offrir.latourdemontady.com/conditions-cartes-cadeaux",
    });
    const doc = await PDFDocument.load(octets);
    expect(doc.getPageCount()).toBe(1);
    const { width, height } = doc.getPage(0).getSize();
    expect(Math.round(width)).toBe(595);
    expect(Math.round(height)).toBe(842);
  });
});

describe("e-mails", () => {
  const bon = {
    code: "LT-7KQ2-M9XA",
    montantCentimes: 8180,
    beneficiaireNom: "<script>Julie</script>",
    acheteurNom: "Paul & Marie",
    expireLe: "2027-12-15",
    dateEnvoi: null,
  };

  it("échappe les noms saisis par le client", () => {
    const { html } = emailRemise(bon, "beneficiaire");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("Paul &amp; Marie");
    expect(html).toContain("LT-7KQ2-M9XA");
  });

  it("signale la vente aux gérants avec le montant et le code", () => {
    const { sujet, html } = emailVenteGerants(bon);
    expect(sujet).toMatch(/81,80/);
    expect(html).toContain("LT-7KQ2-M9XA");
  });
});

import { bornesMois, minuitParis, nomMois } from "@/lib/periode";

describe("périodes du registre", () => {
  it("minuit à Paris en hiver et en été", () => {
    expect(minuitParis("2026-12-01").toISOString()).toBe("2026-11-30T23:00:00.000Z");
    expect(minuitParis("2027-07-01").toISOString()).toBe("2027-06-30T22:00:00.000Z");
  });
  it("bornes d'un mois, décembre compris", () => {
    expect(bornesMois("2026-12")).toEqual({ du: "2026-12-01", au: "2026-12-31", lendemain: "2027-01-01" });
    expect(bornesMois("2028-02").au).toBe("2028-02-29");
  });
  it("nomme le mois en français", () => {
    expect(nomMois("2026-12")).toBe("décembre 2026");
  });
});
