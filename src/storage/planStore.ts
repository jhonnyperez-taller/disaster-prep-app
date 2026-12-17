import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { nuevoId } from './id';
import type { Contacto, Persona, Plan } from './tipos';
import { useYoStore } from './yoStore';

type PlanState = {
  plan: Plan | null; // un solo plan activo
  guardarPlan: (plan: Plan) => void;
  actualizarPlan: (cambios: Partial<Omit<Plan, 'id' | 'contactos' | 'personas'>>) => void;
  borrarPlan: () => void;
  agregarContacto: (c: Omit<Contacto, 'id'>) => string;
  actualizarContacto: (id: string, cambios: Partial<Omit<Contacto, 'id'>>) => void;
  eliminarContacto: (id: string) => void;
  agregarPersona: (p: Omit<Persona, 'id'>) => string;
  actualizarPersona: (id: string, cambios: Partial<Omit<Persona, 'id'>>) => void;
  eliminarPersona: (id: string) => void;
};

// Aplica un cambio al plan activo; no hace nada si no hay plan.
const sobrePlan = (set: (f: (s: PlanState) => Partial<PlanState>) => void, f: (p: Plan) => Plan) =>
  set((s) => (s.plan ? { plan: f(s.plan) } : {}));

export const usePlanStore = create<PlanState>()(
  persist(
    (set) => ({
      plan: null,
      guardarPlan: (plan) => set({ plan }),
      actualizarPlan: (cambios) => sobrePlan(set, (p) => ({ ...p, ...cambios })),
      borrarPlan: () => {
        useYoStore.getState().elegir(null);
        set({ plan: null });
      },
      agregarContacto: (c) => {
        const id = nuevoId();
        sobrePlan(set, (p) => ({ ...p, contactos: [...p.contactos, { ...c, id }] }));
        return id;
      },
      actualizarContacto: (id, cambios) =>
        sobrePlan(set, (p) => ({
          ...p,
          contactos: p.contactos.map((c) => (c.id === id ? { ...c, ...cambios } : c)),
        })),
      eliminarContacto: (id) =>
        sobrePlan(set, (p) => ({ ...p, contactos: p.contactos.filter((c) => c.id !== id) })),
      agregarPersona: (persona) => {
        const id = nuevoId();
        sobrePlan(set, (p) => ({ ...p, personas: [...p.personas, { ...persona, id }] }));
        return id;
      },
      actualizarPersona: (id, cambios) =>
        sobrePlan(set, (p) => ({
          ...p,
          personas: p.personas.map((x) => (x.id === id ? { ...x, ...cambios } : x)),
        })),
      eliminarPersona: (id) => {
        if (useYoStore.getState().personaId === id) useYoStore.getState().elegir(null);
        sobrePlan(set, (p) => ({ ...p, personas: p.personas.filter((x) => x.id !== id) }));
      },
    }),
    { name: 'alertaverde:plan', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
