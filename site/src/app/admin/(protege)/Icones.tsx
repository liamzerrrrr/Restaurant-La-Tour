/** Petites icônes au trait, pour la navigation de l'espace équipe. */
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const IconeAccueil = () => (
  <svg {...base}><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></svg>
);
export const IconeCalendrier = () => (
  <svg {...base}><rect x="3.5" y="5" width="17" height="15" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);
export const IconeScanner = () => (
  <svg {...base}><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" /><path d="M7 12h10" /></svg>
);
export const IconeCadeau = () => (
  <svg {...base}><rect x="3.5" y="8" width="17" height="12" /><path d="M3.5 12h17M12 8v12" /><path d="M12 8c-1.5-3-5-3.5-5-1.2C7 8 12 8 12 8s5 0 5-1.2C17 4.5 13.5 5 12 8z" /></svg>
);
export const IconeReglages = () => (
  <svg {...base}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>
);
export const IconeTelephone = () => (
  <svg {...base}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" /></svg>
);
export const IconeSac = () => (
  <svg {...base}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
