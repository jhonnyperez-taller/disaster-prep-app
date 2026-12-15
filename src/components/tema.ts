export type Tema = {
  fondo: string;
  superficie: string;
  borde: string;
  texto: string;
  textoSuave: string;
  acento: string;
  textoSobreAcento: string;
  aviso: string;
};

export const temaNormal: Tema = {
  fondo: '#0B1220',
  superficie: '#131C2E',
  borde: '#22304A',
  texto: '#E6EDF7',
  textoSuave: '#9FB0C8',
  acento: '#3DDC84',
  textoSobreAcento: '#06210F',
  aviso: '#F5C451',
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
};

export const OBJETIVO_TACTIL_MIN = 48;
