"use client";

import { useEffect, useRef, useState } from "react";

/** Ce que contient le QR code de la carte : l'adresse /admin/valider?code=…, ou le code seul. */
function extraireCode(texte: string): string {
  try {
    const url = new URL(texte);
    const code = url.searchParams.get("code");
    if (code) return code;
  } catch {
    /* pas une adresse : c'est le code lui-même */
  }
  return texte.trim();
}

type Detecteur = { detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/**
 * Ouvre la caméra arrière dans la page et lit le QR code de la carte.
 * Utilise le lecteur intégré du navigateur quand il existe (Chrome, Android),
 * sinon jsQR (iPhone).
 */
export function Scanneur({ onCode, onFermer }: { onCode: (code: string) => void; onFermer: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [message, setMessage] = useState("Ouverture de la caméra…");

  useEffect(() => {
    let flux: MediaStream | null = null;
    let fini = false;
    let minuteur = 0;
    const toile = document.createElement("canvas");
    const ctx = toile.getContext("2d", { willReadFrequently: true });

    const demarrer = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMessage("Ce navigateur ne permet pas d’ouvrir la caméra. Saisissez le code à la main.");
        return;
      }
      try {
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      } catch {
        setMessage("Accès à la caméra refusé. Autorisez-le dans les réglages du navigateur, ou saisissez le code à la main.");
        return;
      }
      const v = video.current;
      if (!v || fini) return;
      v.srcObject = flux;
      await v.play().catch(() => {});
      setMessage("Placez le QR code de la carte dans le cadre.");

      const Natif = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detecteur }).BarcodeDetector;
      const natif = Natif ? new Natif({ formats: ["qr_code"] }) : null;
      const jsQR = natif ? null : (await import("jsqr")).default;

      const lire = async () => {
        if (fini || !v.videoWidth) {
          if (!fini) minuteur = window.setTimeout(lire, 150);
          return;
        }
        let texte: string | null = null;
        if (natif) {
          const r = await natif.detect(v).catch(() => []);
          texte = r[0]?.rawValue ?? null;
        } else if (jsQR && ctx) {
          const l = Math.min(v.videoWidth, 720);
          const h = Math.round((v.videoHeight / v.videoWidth) * l);
          toile.width = l;
          toile.height = h;
          ctx.drawImage(v, 0, 0, l, h);
          const img = ctx.getImageData(0, 0, l, h);
          texte = jsQR(img.data, l, h, { inversionAttempts: "dontInvert" })?.data ?? null;
        }
        if (texte) {
          fini = true;
          navigator.vibrate?.(80);
          onCode(extraireCode(texte));
          return;
        }
        minuteur = window.setTimeout(lire, 150);
      };
      lire();
    };
    demarrer();

    return () => {
      fini = true;
      clearTimeout(minuteur);
      flux?.getTracks().forEach((t) => t.stop());
    };
  }, [onCode]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Scanner le QR code" className="fixed inset-0 z-50 flex flex-col bg-nuit-profond text-creme">
      <div className="relative flex-1 overflow-hidden">
        <video ref={video} playsInline muted className="absolute inset-0 size-full object-cover" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <div className="aspect-square w-[70vw] max-w-sm rounded-2xl border-4 border-creme/90 shadow-[0_0_0_100vmax_rgba(23,21,18,0.55)]" />
        </div>
      </div>
      <div className="space-y-4 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center">
        <p aria-live="polite">{message}</p>
        <button type="button" onClick={onFermer} className="btn btn-clair w-full !min-h-14">
          Annuler
        </button>
      </div>
    </div>
  );
}
