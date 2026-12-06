import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Back-office : rafraîchit la session Supabase à chaque requête et renvoie
 * vers la connexion quiconque n'est pas connecté. Les droits fins (équipe,
 * gérant) sont vérifiés plus loin, par la base elle-même.
 */
export async function middleware(requete: NextRequest) {
  let reponse = NextResponse.next({ request: requete });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !cle) return reponse;

  const supabase = createServerClient(url, cle, {
    cookies: {
      getAll: () => requete.cookies.getAll(),
      setAll: (liste) => {
        liste.forEach(({ name, value }) => requete.cookies.set(name, value));
        reponse = NextResponse.next({ request: requete });
        liste.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const chemin = requete.nextUrl.pathname;
  const libre = chemin === "/admin/connexion" || chemin.startsWith("/auth/");
  if (!user && !libre) {
    const connexion = requete.nextUrl.clone();
    connexion.pathname = "/admin/connexion";
    connexion.search = "";
    connexion.searchParams.set("suite", chemin + requete.nextUrl.search);
    return NextResponse.redirect(connexion);
  }

  // Le back-office ne doit jamais être mis en cache ni indexé.
  reponse.headers.set("Cache-Control", "private, no-store");
  reponse.headers.set("X-Robots-Tag", "noindex, nofollow");
  return reponse;
}

export const config = {
  matcher: ["/admin/:path*", "/auth/:path*"],
};
