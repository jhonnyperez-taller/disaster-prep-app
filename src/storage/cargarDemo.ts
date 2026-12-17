import { ID_PLAN_DEMO, esItemDemo } from '../data/demo';
import { borrarItem } from '../services/avisos';
import { useCheckinStore } from './checkinStore';
import { useKitStore } from './kitStore';
import { usePlanStore } from './planStore';
import { useSesionStore } from './sesionStore';

// Hidrata los stores desde el almacenamiento. Una instalación nueva queda vacía.
export async function hidratarDatos(): Promise<void> {
  await Promise.all([
    useKitStore.persist.rehydrate(),
    usePlanStore.persist.rehydrate(),
    useSesionStore.persist.rehydrate(),
  ]);
}

// Teléfonos que arrancaron con versiones que cargaban el ejemplo.
export const hayEjemplo = (plan: { id: string } | null, items: { id: string }[]) =>
  plan?.id === ID_PLAN_DEMO || items.some(esItemDemo);

// Borra solo el ejemplo: el plan demo con sus llegadas y los ítems demo del botiquín.
export async function borrarEjemplo(): Promise<void> {
  if (usePlanStore.getState().plan?.id === ID_PLAN_DEMO) {
    usePlanStore.getState().borrarPlan();
    useCheckinStore.getState().reiniciar();
  }
  for (const item of useKitStore.getState().items.filter(esItemDemo)) await borrarItem(item.id);
}
