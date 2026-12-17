import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type YoState = {
  personaId: string | null; // quién es el dueño de este teléfono; solo vive aquí, no viaja en el QR del plan
  elegir: (personaId: string | null) => void;
};

export const useYoStore = create<YoState>()(
  persist((set) => ({ personaId: null, elegir: (personaId) => set({ personaId }) }), {
    name: 'alertaverde:yo',
    storage: createJSONStorage(() => AsyncStorage),
  }),
);
