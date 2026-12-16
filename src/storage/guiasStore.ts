import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type GuiasState = {
  // tipo de guía -> id de paso -> marcado
  progreso: Record<string, Record<string, true>>;
  alternarPaso: (tipo: string, pasoId: string) => void;
  reiniciar: (tipo: string) => void;
};

export const useGuiasStore = create<GuiasState>()(
  persist(
    (set) => ({
      progreso: {},
      alternarPaso: (tipo, pasoId) =>
        set((s) => {
          const { [pasoId]: marcado, ...resto } = s.progreso[tipo] ?? {};
          return { progreso: { ...s.progreso, [tipo]: marcado ? resto : { ...resto, [pasoId]: true } } };
        }),
      reiniciar: (tipo) =>
        set((s) => {
          const { [tipo]: _quitado, ...resto } = s.progreso;
          return { progreso: resto };
        }),
    }),
    { name: 'alertaverde:guias', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
