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

export const VENTANA_REPETIDA_MS = 3000;

export type UltimaLectura = { contenido: string; en: number } | null;

// La cámara repite el aviso mientras el QR sigue delante: cada repetición renueva la marca,
// así solo se vuelve a aceptar el mismo QR tras apartarlo VENTANA_REPETIDA_MS.
export function filtrarLectura(
  ultima: UltimaLectura,
  contenido: string,
  ahora = Date.now(),
): { procesar: boolean; ultima: NonNullable<UltimaLectura> } {
  const repetida = !!ultima && ultima.contenido === contenido && ahora - ultima.en < VENTANA_REPETIDA_MS;
  return { procesar: !repetida, ultima: { contenido, en: ahora } };
}
