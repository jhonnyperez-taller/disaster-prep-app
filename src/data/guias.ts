import type { ClaveTexto } from '../i18n';
import corte_energia from './guias/corte_energia.json';
import incendio from './guias/incendio.json';
import inundacion from './guias/inundacion.json';
import sismo from './guias/sismo.json';
import tormenta from './guias/tormenta.json';

export const TIPOS_GUIA = ['sismo', 'incendio', 'inundacion', 'tormenta', 'corte_energia'] as const;
export type TipoGuia = (typeof TIPOS_GUIA)[number];
export type EstadoGuia = 'borrador' | 'validado';
export type Paso = { id: string; texto: string };

// Esquema de cada JSON de src/data/guias/. Ver README para reemplazar el contenido.
export type Guia = {
  tipo: TipoGuia;
  titulo: string;
  icono?: string;
  secciones: { antes: Paso[]; durante: Paso[]; despues: Paso[] };
  pasos_clave: string[]; // exactamente 5, los usa el modo emergencia
  fuente: string;
  version: string; // semver
  estado: EstadoGuia;
  fecha_revision: string; // ISO
};

const SECCIONES = ['antes', 'durante', 'despues'] as const;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const esTexto = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

function esPaso(v: unknown): v is Paso {
  return esObjeto(v) && esTexto(v.id) && esTexto(v.texto);
}

export function esGuiaValida(v: unknown): v is Guia {
  if (!esObjeto(v)) return false;
  if (!TIPOS_GUIA.includes(v.tipo as TipoGuia) || !esTexto(v.titulo)) return false;
  if (v.icono !== undefined && typeof v.icono !== 'string') return false;
  if (!esObjeto(v.secciones)) return false;
  const ids = new Set<string>();
  for (const s of SECCIONES) {
    const pasos = v.secciones[s];
    if (!Array.isArray(pasos) || !pasos.every(esPaso)) return false;
    for (const p of pasos) {
      if (ids.has(p.id)) return false;
      ids.add(p.id);
    }
  }
  if (!Array.isArray(v.pasos_clave) || v.pasos_clave.length !== 5 || !v.pasos_clave.every(esTexto)) return false;
  if (!esTexto(v.fuente) || !esTexto(v.version) || !SEMVER.test(v.version)) return false;
  if (v.estado !== 'borrador' && v.estado !== 'validado') return false;
  return (
    typeof v.fecha_revision === 'string' &&
    /^\d{4}-\d{2}-\d{2}/.test(v.fecha_revision) &&
    !Number.isNaN(Date.parse(v.fecha_revision))
  );
}

// Valida cada archivo: los inválidos se omiten y se informan por nombre de archivo.
export function cargarGuias(archivos: Record<string, unknown>): { guias: Guia[]; omitidas: string[] } {
  const guias: Guia[] = [];
  const omitidas: string[] = [];
  for (const [nombre, crudo] of Object.entries(archivos)) {
    if (esGuiaValida(crudo)) guias.push(crudo);
    else omitidas.push(nombre);
  }
  return { guias, omitidas };
}

const cargadas = cargarGuias({ sismo, incendio, inundacion, tormenta, corte_energia });

export const obtenerGuias = (): Guia[] => cargadas.guias;
export const obtenerGuia = (tipo: string): Guia | undefined => cargadas.guias.find((g) => g.tipo === tipo);
export const guiasOmitidas = (): string[] => cargadas.omitidas;

export const claveEstado = (estado: EstadoGuia): ClaveTexto =>
  estado === 'validado' ? 'guiaDetalle.validado' : 'guiaDetalle.borrador';
