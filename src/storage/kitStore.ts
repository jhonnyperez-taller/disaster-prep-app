import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { nuevoId } from './id';
import type { KitItem } from './tipos';

type KitState = {
  items: KitItem[];
  agregarItem: (item: Omit<KitItem, 'id'>) => string;
  actualizarItem: (id: string, cambios: Partial<Omit<KitItem, 'id'>>) => void;
  eliminarItem: (id: string) => void;
};

export const useKitStore = create<KitState>()(
  persist(
    (set) => ({
      items: [],
      agregarItem: (item) => {
        const id = nuevoId();
        set((s) => ({ items: [...s.items, { ...item, id }] }));
        return id;
      },
      actualizarItem: (id, cambios) =>
        set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...cambios } : i)) })),
      eliminarItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
    }),
    { name: 'alertaverde:kit', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
