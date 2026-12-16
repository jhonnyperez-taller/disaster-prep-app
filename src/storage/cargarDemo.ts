import AsyncStorage from '@react-native-async-storage/async-storage';

import { botiquinDemo, planDemo } from '../data/demo';
import { useKitStore } from './kitStore';
import { usePlanStore } from './planStore';
import { useSesionStore } from './sesionStore';

export const CLAVE_DEMO_CARGADO = 'alertaverde:demoCargado';

// Hidrata los stores y, solo en el primer arranque, carga los datos demo.
// La marca persistida impide recargarlos aunque el usuario los borre.
export async function cargarDatosDemo(ahora: Date = new Date()): Promise<void> {
  await Promise.all([
    useKitStore.persist.rehydrate(),
    usePlanStore.persist.rehydrate(),
    useSesionStore.persist.rehydrate(),
  ]);
  if (await AsyncStorage.getItem(CLAVE_DEMO_CARGADO)) return;
  usePlanStore.getState().guardarPlan(planDemo());
  useKitStore.setState({ items: botiquinDemo(ahora) });
  await AsyncStorage.setItem(CLAVE_DEMO_CARGADO, '1');
}
