// Contrato del anuncio BLE de Alerta Verde. Por el aire solo viaja: hash corto del grupo,
// referencia de la persona dentro del plan, id efímero del dispositivo (nuevo en cada sesión) y estado.
// Ni el nombre ni el teléfono: la referencia solo se entiende con el plan.
export const SERVICIO_UUID = '6f1a7c10-5b0e-4c52-9d1e-a1e47a0b3f01';
export const COMPANY_ID = 0xffff; // id reservado para pruebas; los datos son propios de la app
export const VENTANA_MS = 30_000;
export const UMBRAL_MUY_CERCA = -60; // dBm, aproximado
export const UMBRAL_CERCA = -80; // dBm, aproximado

export type Estado = 'bien' | 'ayuda';
export type Distancia = 'muyCerca' | 'cerca' | 'lejos';
// grupo: 6 hex, persona: 4 hex (SIN_PERSONA si no eligió «soy yo»), id: 4 hex
export type Anuncio = { grupo: string; persona: string; id: string; estado: Estado };
export const SIN_PERSONA = '0000';

const ESTADOS: Estado[] = ['bien', 'ayuda'];

// FNV-1a de 32 bits, truncado a 24 bits (6 hex): suficiente para separar grupos, no es un secreto.
export function hashGrupo(codigo: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < codigo.length; i++) h = Math.imul(h ^ codigo.charCodeAt(i), 0x01000193);
  return ((h >>> 0) & 0xffffff).toString(16).padStart(6, '0');
}

// FNV-1a de 32 bits plegado a 16 bits; no depende del orden de las personas. 0000 queda reservado.
export function refPersona(personaId: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < personaId.length; i++) h = Math.imul(h ^ personaId.charCodeAt(i), 0x01000193);
  const r = ((h >>> 16) ^ (h & 0xffff)) || 1;
  return r.toString(16).padStart(4, '0');
}

// La persona con esa referencia en el plan; null si no hay ninguna o la referencia es ambigua.
export function personaPorRef<P extends { id: string }>(personas: P[], ref: string): P | null {
  const coinciden = personas.filter((p) => refPersona(p.id) === ref);
  return coinciden.length === 1 ? coinciden[0] : null;
}

export function nuevoIdEfimero(): string {
  return Array.from({ length: 4 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

const aBytes = (hex: string) => (hex.match(/[0-9a-f]{2}/g) ?? []).map((h) => parseInt(h, 16));
const aHex = (bytes: number[]) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('');

// 8 bytes: grupo (3) + persona (2) + id (2) + estado (1). Con el UUID de 128 bits son 30 de los 31 bytes del anuncio.
export function codificarAnuncio({ grupo, persona, id, estado }: Anuncio): number[] {
  return [...aBytes(grupo), ...aBytes(persona), ...aBytes(id), ESTADOS.indexOf(estado)];
}

export function decodificarAnuncio(bytes: number[]): Anuncio | null {
  if (bytes.length !== 8 || bytes[7] >= ESTADOS.length) return null;
  return {
    grupo: aHex(bytes.slice(0, 3)),
    persona: aHex(bytes.slice(3, 5)),
    id: aHex(bytes.slice(5, 7)),
    estado: ESTADOS[bytes[7]],
  };
}

// ble-plx entrega los datos de fabricante en base64, con el id de compañía (2 bytes) delante.
export function decodificarFabricante(base64: string | null): Anuncio | null {
  if (!base64) return null;
  try {
    const bytes = Array.from(atob(base64), (c) => c.charCodeAt(0));
    return decodificarAnuncio(bytes.slice(2));
  } catch {
    return null;
  }
}

export function categoriaDistancia(rssi: number): Distancia {
  if (rssi >= UMBRAL_MUY_CERCA) return 'muyCerca';
  if (rssi >= UMBRAL_CERCA) return 'cerca';
  return 'lejos';
}

export type Visto = { id: string; persona: string; estado: Estado; rssi: number; visto: number };
export type Vistos = Record<string, Visto>;

const ALFA = 0.3; // suavizado exponencial del RSSI

// Registra una lectura: suaviza el RSSI y conserva el último estado.
export function registrarVisto(vistos: Vistos, a: Anuncio, rssi: number, ahora: number): Vistos {
  const previo = vistos[a.id];
  const suave = previo ? previo.rssi + ALFA * (rssi - previo.rssi) : rssi;
  return { ...vistos, [a.id]: { id: a.id, persona: a.persona, estado: a.estado, rssi: suave, visto: ahora } };
}

export function vigentes(vistos: Vistos, ahora: number): Visto[] {
  return Object.values(vistos).filter((v) => ahora - v.visto <= VENTANA_MS);
}
