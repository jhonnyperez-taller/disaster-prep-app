// Contrato del anuncio BLE de Alerta Verde. Por el aire solo viaja: hash corto del grupo,
// id efímero del dispositivo (nuevo en cada sesión) y estado. Nada personal.
export const SERVICIO_UUID = '6f1a7c10-5b0e-4c52-9d1e-a1e47a0b3f01';
export const COMPANY_ID = 0xffff; // id reservado para pruebas; los datos son propios de la app
export const VENTANA_MS = 30_000;
export const UMBRAL_MUY_CERCA = -60; // dBm, aproximado
export const UMBRAL_CERCA = -80; // dBm, aproximado

export type Estado = 'bien' | 'ayuda';
export type Distancia = 'muyCerca' | 'cerca' | 'lejos';
export type Anuncio = { grupo: string; id: string; estado: Estado }; // grupo: 6 hex, id: 8 hex

const ESTADOS: Estado[] = ['bien', 'ayuda'];

// FNV-1a de 32 bits, truncado a 24 bits (6 hex): suficiente para separar grupos, no es un secreto.
export function hashGrupo(codigo: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < codigo.length; i++) h = Math.imul(h ^ codigo.charCodeAt(i), 0x01000193);
  return ((h >>> 0) & 0xffffff).toString(16).padStart(6, '0');
}

export function nuevoIdEfimero(): string {
  return Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

const aBytes = (hex: string) => (hex.match(/[0-9a-f]{2}/g) ?? []).map((h) => parseInt(h, 16));
const aHex = (bytes: number[]) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('');

// 8 bytes: grupo (3) + id (4) + estado (1). Con el UUID de 128 bits caben en los 31 bytes del anuncio.
export function codificarAnuncio({ grupo, id, estado }: Anuncio): number[] {
  return [...aBytes(grupo), ...aBytes(id), ESTADOS.indexOf(estado)];
}

export function decodificarAnuncio(bytes: number[]): Anuncio | null {
  if (bytes.length !== 8 || bytes[7] >= ESTADOS.length) return null;
  return { grupo: aHex(bytes.slice(0, 3)), id: aHex(bytes.slice(3, 7)), estado: ESTADOS[bytes[7]] };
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

export type Visto = { id: string; estado: Estado; rssi: number; visto: number };
export type Vistos = Record<string, Visto>;

const ALFA = 0.3; // suavizado exponencial del RSSI

// Registra una lectura: suaviza el RSSI y conserva el último estado.
export function registrarVisto(vistos: Vistos, a: Anuncio, rssi: number, ahora: number): Vistos {
  const previo = vistos[a.id];
  const suave = previo ? previo.rssi + ALFA * (rssi - previo.rssi) : rssi;
  return { ...vistos, [a.id]: { id: a.id, estado: a.estado, rssi: suave, visto: ahora } };
}

export function vigentes(vistos: Vistos, ahora: number): Visto[] {
  return Object.values(vistos).filter((v) => ahora - v.visto <= VENTANA_MS);
}
