import type { Metadata, Viewport } from "next";
// Century Gothic est la police de la maison. Jost, géométrique et très proche,
// prend le relais sur les appareils qui ne l'ont pas. Auto-hébergée : aucun
// appel à Google Fonts, donc rien à déclarer au titre du RGPD.
import "@fontsource-variable/jost";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://www.latourdemontady.com"),
  title: {
    default: "Restaurant La Tour — Montady",
    template: "%s — Restaurant La Tour, Montady",
  },
  description:
    "Cuisine de saison du chef Tony Mattu, face à l’étang de Montady, près de Béziers. Réservez votre table en ligne ou offrez une carte cadeau.",
  openGraph: { type: "website", locale: "fr_FR", siteName: "Restaurant La Tour", images: ["/images/og-image.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#33373d",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
