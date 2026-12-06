import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { cheminSur } from "@/lib/admin";

/**
 * Arrivée depuis un e-mail Supabase (invitation d'un membre de l'équipe ou
 * mot de passe oublié). Deux formats existent selon l'origine du lien :
 * « code » (demande faite depuis ce navigateur) ou « token_hash » (invitation).
 */
export async function GET(requete: NextRequest) {
  const p = requete.nextUrl.searchParams;
  const suite = cheminSur(p.get("suite") ?? p.get("next"));
  const db = await supabaseConnecte();

  let ok = false;
  const code = p.get("code");
  const tokenHash = p.get("token_hash");
  const type = p.get("type") as EmailOtpType | null;

  if (code) {
    ok = !(await db.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await db.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }

  const cible = requete.nextUrl.clone();
  cible.search = "";
  if (ok) {
    cible.pathname = suite.split("?")[0];
  } else {
    cible.pathname = "/admin/connexion";
    cible.searchParams.set("erreur", "lien");
  }
  return NextResponse.redirect(cible);
}
