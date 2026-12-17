export type Tema = {
  fondo: string;
  superficie: string;
  borde: string;
  texto: string;
  textoSuave: string;
  acento: string;
  textoSobreAcento: string;
  aviso: string;
  peligro: string;
  textoSobrePeligro: string;
  tipografia: typeof tipografia;
  espaciado: typeof espaciado;
  radios: typeof radios;
};

// Escalas compartidas por ambos temas.
const tipografia = { pequeno: 14, cuerpo: 16, subtitulo: 18, seccion: 20, grande: 24, titulo: 28 };
const espaciado = { xs: 4, s: 8, m: 12, l: 16, xl: 24 };
const radios = { s: 12, m: 16, l: 20 };
const escalas = { tipografia, espaciado, radios };

export const temaNormal: Tema = {
  fondo: '#0B1220',
  superficie: '#131C2E',
  borde: '#22304A',
  texto: '#E6EDF7',
  textoSuave: '#9FB0C8',
  acento: '#3DDC84',
  textoSobreAcento: '#06210F',
  aviso: '#F5C451',
  peligro: '#E5484D',
  textoSobrePeligro: '#1A0505',
  ...escalas,
};

// Variante para el modo emergencia: máximo contraste, sin tonos intermedios.
export const temaAltoContraste: Tema = {
  fondo: '#000000',
  superficie: '#000000',
  borde: '#FFFFFF',
  texto: '#FFFFFF',
  textoSuave: '#FFFFFF',
  acento: '#3DDC84',
  textoSobreAcento: '#000000',
  aviso: '#FFFF00',
  peligro: '#FF4D4D',
  textoSobrePeligro: '#000000',
  ...escalas,
};

export const OBJETIVO_TACTIL_MIN = 48;
