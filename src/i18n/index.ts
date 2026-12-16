import { es } from './es';

type Hojas<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Hojas<T[K], `${P}${K}.`>;
}[keyof T & string];

export type ClaveTexto = Hojas<typeof es>;

// Lee un texto por ruta con puntos, p. ej. t('inicio.titulo').
export function t(clave: ClaveTexto): string {
  let valor: unknown = es;
  for (const parte of clave.split('.')) {
    valor = (valor as Record<string, unknown>)[parte];
  }
  return valor as string;
}

// Sustituye {marcas} en un texto, p. ej. rellenar('{n} de {m}', { n: 1, m: 4 }).
export function rellenar(texto: string, valores: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (_, k) => String(valores[k]));
}
