const TZ = "America/Argentina/Buenos_Aires";
export const fmtFecha = (d: Date | null) =>
  d ? d.toLocaleDateString("es-AR", { day: "2-digit", month: "short", timeZone: TZ }).replace(".", "") : "—";
export const fmtFechaLarga = (d: Date | null) =>
  d ? d.toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric", timeZone: TZ }) : "—";
export const dias = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);
export const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
export const fmtHoras = (h: number) => `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, "0")} min`;
