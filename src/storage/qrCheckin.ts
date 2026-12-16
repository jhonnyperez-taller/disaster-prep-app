import type { Persona, Plan } from './tipos';

const PREFIJO = 'alertaverde://checkin?';

// Contrato del QR (también lo lee el work order 8): alertaverde://checkin?plan=<planId>&persona=<personaId>
export function contenidoQr(planId: string, personaId: string): string {
  return `${PREFIJO}plan=${encodeURIComponent(planId)}&persona=${encodeURIComponent(personaId)}`;
}

export type ResultadoQr =
  | { ok: true; persona: Persona }
  | { ok: false; motivo: 'formato' | 'otroPlan' | 'personaBorrada' };

export function analizarQr(contenido: string, plan: Plan): ResultadoQr {
  if (!contenido.startsWith(PREFIJO)) return { ok: false, motivo: 'formato' };
  const params: Record<string, string> = {};
  try {
    for (const par of contenido.slice(PREFIJO.length).split('&')) {
      const [clave, valor] = par.split('=');
      if (clave && valor) params[clave] = decodeURIComponent(valor);
    }
  } catch {
    return { ok: false, motivo: 'formato' };
  }
  if (!params.plan || !params.persona) return { ok: false, motivo: 'formato' };
  if (params.plan !== plan.id) return { ok: false, motivo: 'otroPlan' };
  const persona = plan.personas.find((p) => p.id === params.persona);
  return persona ? { ok: true, persona } : { ok: false, motivo: 'personaBorrada' };
}
