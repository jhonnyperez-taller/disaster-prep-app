import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type CheckinState = {
  llegadas: Record<string, string>; // personaId -> hora de llegada (ISO)
  marcar: (personaId: string) => void; // repetir no cambia la hora ni duplica
  desmarcar: (personaId: string) => void;
  reiniciar: () => void;
};

export const useCheckinStore = create<CheckinState>()(
  persist(
    (set) => ({
      llegadas: {},
      marcar: (personaId) =>
        set((s) =>
          s.llegadas[personaId] ? {} : { llegadas: { ...s.llegadas, [personaId]: new Date().toISOString() } },
        ),
      desmarcar: (personaId) =>
        set((s) => {
          const { [personaId]: _quitada, ...resto } = s.llegadas;
          return { llegadas: resto };
        }),
      reiniciar: () => set({ llegadas: {} }),
    }),
    { name: 'alertaverde:checkin', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
