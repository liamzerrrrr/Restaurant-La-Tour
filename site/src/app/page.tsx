import { redirect } from "next/navigation";

// Lot 1 : l'application vit sur offrir.latourdemontady.com, sa racine mène à la
// carte cadeau. Au lot 2, cette page devient l'accueil du nouveau site.
export default function Accueil() {
  redirect("/offrir");
}
