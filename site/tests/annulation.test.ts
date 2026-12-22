import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const resa = {
  id: "r1", jeton: "jeton-de-test-0123456789", jour: "2026-12-22", heure: "13:00:00", service: "midi", couverts: 4,
  nom: "<b>Dupont</b>", telephone: "0600000000", email: "client@exemple.fr", message: null, statut: "annulee",
  annulee_par: "client", source: "en_ligne", confirmation_le: null, rappel_le: null, avis_le: null,
};
const rpc = vi.fn();
vi.mock("@/lib/supabase/serveur", () => ({ supabaseService: () => ({ rpc }), supabaseConnecte: async () => ({ rpc }) }));
vi.mock("@/lib/admin", () => ({ exigerMembre: async () => {}, exigerGerant: async () => {}, messageErreur: (e: { message: string }) => e.message }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

import { annulerReservation } from "@/app/(site)/reserver/actions";
import { changerStatut } from "@/app/admin/(protege)/reservations/actions";

const envoi = vi.fn();
const corps = () => JSON.parse(envoi.mock.calls[0][1].body);

beforeEach(() => {
  vi.stubGlobal("fetch", envoi);
  vi.stubEnv("RESEND_API_KEY", "test");
  vi.stubEnv("EMAIL_EXPEDITEUR", "contact@exemple.fr");
  vi.stubEnv("EMAIL_GERANTS", "gerant@exemple.fr, second@exemple.fr");
  vi.stubEnv("SITE_URL", "https://exemple.fr");
  vi.spyOn(console, "error").mockImplementation(() => {});
  envoi.mockReset().mockResolvedValue(new Response("{}"));
  rpc.mockReset().mockResolvedValue({ data: resa, error: null });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("alerte d'annulation", () => {
  it("prévient tous les gérants quand le client annule", async () => {
    await expect(annulerReservation(resa.jeton)).rejects.toThrow("REDIRECT");
    expect(envoi).toHaveBeenCalledTimes(1);
    expect(corps().to).toEqual(["gerant@exemple.fr", "second@exemple.fr"]);
    expect(corps().subject).toBe("Réservation annulée : mardi 22 décembre à 13 h 00, 4 personnes");
    expect(corps().reply_to).toBe("client@exemple.fr");
    expect(corps().html).toContain("0600000000");
    expect(corps().html).toContain("https://exemple.fr/admin/reservations?jour=2026-12-22");
    expect(corps().html).not.toContain("<b>Dupont</b>");
  });

  it("aboutit même si l'e-mail est refusé", async () => {
    envoi.mockResolvedValue(new Response("non", { status: 500 }));
    await expect(annulerReservation(resa.jeton)).rejects.toThrow("REDIRECT");
  });

  it("n'envoie rien si l'annulation est refusée", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "Trop tard" } });
    expect(await annulerReservation(resa.jeton)).toEqual({ erreur: "Trop tard" });
    expect(envoi).not.toHaveBeenCalled();
  });

  it("prévient aussi quand l'équipe annule, mais pas pour les autres statuts", async () => {
    const id = "3f2b8c1e-5d4a-4b6f-9a7e-1c2d3e4f5a6b";
    await changerStatut(id, "venue");
    expect(envoi).not.toHaveBeenCalled();
    await changerStatut(id, "annulee");
    expect(envoi).toHaveBeenCalledTimes(1);
  });
});
