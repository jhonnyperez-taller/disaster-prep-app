export type EstadoItem = 'vigente' | 'porVencer' | 'vencido' | 'sinVencimiento';

export const VENTANA_DIAS = 30;

const DIA_MS = 24 * 60 * 60 * 1000;
const inicioDelDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

// Días naturales (hora local) desde `ahora` hasta la fecha; negativo si ya pasó.
export function diasHasta(fechaIso: string, ahora: Date): number {
  return Math.round((inicioDelDia(new Date(fechaIso)) - inicioDelDia(ahora)) / DIA_MS);
}

export function estadoItem(fechaIso: string | undefined, ahora: Date): EstadoItem {
  if (!fechaIso) return 'sinVencimiento';
  const dias = diasHasta(fechaIso, ahora);
  if (dias < 0) return 'vencido';
  return dias <= VENTANA_DIAS ? 'porVencer' : 'vigente';
}
