import { Navigation } from "@/components/Navigation";
import { PiedDePage } from "@/components/PiedDePage";
import { BarreReserver } from "@/components/BarreReserver";

export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-papier focus:px-4 focus:py-2">
        Aller au contenu
      </a>
      <Navigation />
      <div id="contenu">{children}</div>
      <PiedDePage />
      <BarreReserver />
    </>
  );
}
