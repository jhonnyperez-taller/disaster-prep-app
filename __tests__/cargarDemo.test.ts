import AsyncStorage from '@react-native-async-storage/async-storage';

import { cargarDatosDemo } from '../src/storage/cargarDemo';
import { useKitStore } from '../src/storage/kitStore';
import { usePlanStore } from '../src/storage/planStore';

const DIA_MS = 24 * 60 * 60 * 1000;
const ahora = new Date('2026-01-10T12:00:00.000Z');

// Simula cerrar la app: se pierde el estado en memoria, no el de AsyncStorage.
const cerrarApp = async () => {
  const claves = await AsyncStorage.getAllKeys();
  const guardado = await AsyncStorage.multiGet(claves);
  useKitStore.setState({ items: [] });
  usePlanStore.setState({ plan: null });
  await AsyncStorage.clear(); // setState también persiste: se restaura lo que había en disco
  await AsyncStorage.multiSet(guardado.map(([k, v]) => [k, v ?? '']));
};

beforeEach(async () => {
  await AsyncStorage.clear();
  useKitStore.setState({ items: [] });
  usePlanStore.setState({ plan: null });
  await AsyncStorage.clear();
});

test('el primer arranque carga plan y botiquín demo', async () => {
  await cargarDatosDemo(ahora);
  const plan = usePlanStore.getState().plan;
  expect(plan?.contactos).toHaveLength(2);
  expect(plan?.personas).toHaveLength(4);
  const items = useKitStore.getState().items;
  expect(items).toHaveLength(8);
  const dias = items
    .filter((i) => i.fechaVencimiento)
    .map((i) => Math.round((Date.parse(i.fechaVencimiento!) - ahora.getTime()) / DIA_MS));
  expect(dias).toEqual(expect.arrayContaining([10, -30]));
});

test('al reabrir los datos siguen y no se duplican', async () => {
  await cargarDatosDemo(ahora);
  await cerrarApp();
  await cargarDatosDemo(ahora);
  expect(useKitStore.getState().items).toHaveLength(8);
  expect(usePlanStore.getState().plan?.id).toBe('demo-plan');
});

test('si el usuario borra los datos, no se vuelven a cargar', async () => {
  await cargarDatosDemo(ahora);
  useKitStore.getState().items.forEach((i) => useKitStore.getState().eliminarItem(i.id));
  usePlanStore.getState().borrarPlan();
  await cerrarApp();
  await cargarDatosDemo(ahora);
  expect(useKitStore.getState().items).toHaveLength(0);
  expect(usePlanStore.getState().plan).toBeNull();
});
