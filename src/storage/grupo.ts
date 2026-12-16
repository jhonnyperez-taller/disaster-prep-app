const PREFIJO = 'alertaverde://grupo?codigo=';
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O/1/I para escribirlo a mano
const LARGO = 8;

export function nuevoCodigoGrupo(): string {
  return Array.from({ length: LARGO }, () => ALFABETO[Math.floor(Math.random() * ALFABETO.length)]).join('');
}

// Normaliza lo escrito a mano; devuelve null si no es un código válido.
export function normalizarCodigo(texto: string): string | null {
  const c = texto.trim().toUpperCase();
  return c.length === LARGO && [...c].every((x) => ALFABETO.includes(x)) ? c : null;
}

// Contrato del QR «Unirse al grupo»: alertaverde://grupo?codigo=<codigo>
export const contenidoQrGrupo = (codigo: string) => `${PREFIJO}${encodeURIComponent(codigo)}`;

export function analizarQrGrupo(contenido: string): string | null {
  if (!contenido.startsWith(PREFIJO)) return null;
  try {
    return normalizarCodigo(decodeURIComponent(contenido.slice(PREFIJO.length)));
  } catch {
    return null;
  }
}
