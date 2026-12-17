import { useCheckinStore } from './checkinStore';
import { normalizarCodigo } from './grupo';
import { usePlanStore } from './planStore';
import type { Contacto, Persona, Plan } from './tipos';
import { useYoStore } from './yoStore';

const PREFIJO = 'alertaverde://plan?';
const VERSION = '1';
export const MAX_QR = 2953; // bytes que admite un QR en modo binario con corrección baja

// Contrato del QR del plan: alertaverde://plan?v=1&d=<plan en JSON>.
// Los caracteres no ASCII van como \uXXXX para que ningún lector adivine mal la codificación.
export function contenidoQrPlan(plan: Plan): string {
  const json = JSON.stringify(plan).replace(/[\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
  return `${PREFIJO}v=${VERSION}&d=${json}`;
}

export type ResultadoQrPlan =
  | { ok: true; plan: Plan }
  | { ok: false; motivo: 'formato' | 'version' | 'incompleto' };

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const sonTextos = (x: Record<string, unknown>, claves: string[]) => claves.every((k) => typeof x[k] === 'string');

const esContacto = (x: unknown): x is Contacto =>
  esObjeto(x) && sonTextos(x, ['id', 'nombre', 'telefono']) && (x.relacion === undefined || typeof x.relacion === 'string');
const esPersona = (x: unknown): x is Persona => esObjeto(x) && sonTextos(x, ['id', 'nombre', 'rol']);

function esPlan(x: unknown): x is Plan {
  return (
    esObjeto(x) &&
    sonTextos(x, ['id', 'nombreLugar', 'puntoEncuentro', 'rutaEvacuacion', 'numeroEmergencias', 'codigoGrupo']) &&
    !!x.id &&
    normalizarCodigo(x.codigoGrupo as string) === x.codigoGrupo &&
    Array.isArray(x.contactos) &&
    x.contactos.every(esContacto) &&
    Array.isArray(x.personas) &&
    x.personas.every(esPersona)
  );
}

export function analizarQrPlan(contenido: string): ResultadoQrPlan {
  if (!contenido.startsWith(PREFIJO)) return { ok: false, motivo: 'formato' };
  const [, version, json] = /^v=([^&]*)(?:&d=([\s\S]*))?$/.exec(contenido.slice(PREFIJO.length)) ?? [];
  if (version !== VERSION) return { ok: false, motivo: version ? 'version' : 'formato' };
  try {
    const plan: unknown = JSON.parse(json ?? '');
    return esPlan(plan) ? { ok: true, plan } : { ok: false, motivo: 'incompleto' };
  } catch {
    return { ok: false, motivo: 'incompleto' };
  }
}

// Reemplaza el plan activo. Con el mismo id se conservan las llegadas de quienes siguen en el plan.
export function importarPlan(plan: Plan): void {
  const mismoPlan = usePlanStore.getState().plan?.id === plan.id;
  const { llegadas } = useCheckinStore.getState();
  useCheckinStore.setState({
    llegadas: Object.fromEntries(
      Object.entries(llegadas).filter(([id]) => mismoPlan && plan.personas.some((p) => p.id === id)),
    ),
  });
  // «Soy yo» sigue valiendo solo con el mismo plan y si la persona sigue en él.
  const yo = useYoStore.getState().personaId;
  if (yo && !(mismoPlan && plan.personas.some((p) => p.id === yo))) useYoStore.getState().elegir(null);
  usePlanStore.getState().guardarPlan(plan);
}
