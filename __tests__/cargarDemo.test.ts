import AsyncStorage from '@react-native-async-storage/async-storage';

import { botiquinDemo, planDemo } from '../src/data/demo';
import { borrarEjemplo, hayEjemplo, hidratarDatos } from '../src/storage/cargarDemo';
import { useCheckinStore } from '../src/storage/checkinStore';
import { useKitStore } from '../src/storage/kitStore';
import { usePlanStore } from '../src/storage/planStore';

jest.mock('expo-notifications', () => ({ cancelScheduledNotificationAsync: jest.fn() }));

beforeEach(async () => {
  await AsyncStorage.clear();
  useKitStore.setState({ items: [] });
  usePlanStore.setState({ plan: null });
  useCheckinStore.setState({ llegadas: {} });
  await AsyncStorage.clear();
});

test('una instalación nueva queda sin plan, botiquín ni check-in', async () => {
  await hidratarDatos();
  expect(usePlanStore.getState().plan).toBeNull();
  expect(useKitStore.getState().items).toEqual([]);
  expect(useCheckinStore.getState().llegadas).toEqual({});
  expect(hayEjemplo(null, [])).toBe(false);
});

test('borrar el ejemplo quita el plan, sus llegadas y los ítems demo, y conserva los propios', async () => {
  usePlanStore.getState().guardarPlan(planDemo());
  useKitStore.setState({ items: botiquinDemo(new Date()) });
  const propio = useKitStore.getState().agregarItem({ nombre: 'Mantas', cantidad: 2 });
  useCheckinStore.getState().marcar('demo-persona-1');
  expect(hayEjemplo(usePlanStore.getState().plan, useKitStore.getState().items)).toBe(true);

  await borrarEjemplo();

  expect(usePlanStore.getState().plan).toBeNull();
  expect(useCheckinStore.getState().llegadas).toEqual({});
  expect(useKitStore.getState().items.map((i) => i.id)).toEqual([propio]);
});

test('borrar el ejemplo no toca un plan propio', async () => {
  usePlanStore.getState().guardarPlan({ ...planDemo(), id: 'mi-plan' });
  useCheckinStore.getState().marcar('demo-persona-1');
  await borrarEjemplo();
  expect(usePlanStore.getState().plan?.id).toBe('mi-plan');
  expect(Object.keys(useCheckinStore.getState().llegadas)).toEqual(['demo-persona-1']);
});
