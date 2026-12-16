import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { TipoGuia } from '../data/guias';

export type Sesion = { tipo: TipoGuia; activadaEn: number; simulacro: boolean };

type SesionState = {
  sesion: Sesion | null; // sesión de emergencia activa
  iniciar: (tipo: TipoGuia, simulacro: boolean, ahora?: number) => void;
  terminar: () => void;
};

export const useSesionStore = create<SesionState>()(
  persist(
    (set) => ({
      sesion: null,
      iniciar: (tipo, simulacro, ahora = Date.now()) => set({ sesion: { tipo, activadaEn: ahora, simulacro } }),
      terminar: () => set({ sesion: null }),
    }),
    { name: 'alertaverde:sesion', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

// Segundos desde la activación, calculados con la hora persistida (nunca negativos).
export const segundosTranscurridos = (activadaEn: number, ahora: number = Date.now()): number =>
  Math.max(0, Math.floor((ahora - activadaEn) / 1000));

// mm:ss, o hh:mm:ss desde la primera hora.
export function formatearTiempo(segundos: number): string {
  const dos = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  return h > 0 ? `${dos(h)}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}`;
}
