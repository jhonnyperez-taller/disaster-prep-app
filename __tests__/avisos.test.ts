import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import { borrarItem, probarAviso, sincronizarAviso } from '../src/services/avisos';
import { useKitStore } from '../src/storage/kitStore';

jest.mock('expo-notifications', () => ({
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  SchedulableTriggerInputTypes: { DATE: 'date', TIME_INTERVAL: 'timeInterval' },
}));

const ahora = new Date(2026, 0, 10, 15, 30);
const enDias = (n: number) => new Date(2026, 0, 10 + n, 12).toISOString();
const programar = Notifications.scheduleNotificationAsync as jest.Mock;
const cancelar = Notifications.cancelScheduledNotificationAsync as jest.Mock;

beforeEach(async () => {
  jest.clearAllMocks();
  useKitStore.setState({ items: [] });
  await AsyncStorage.clear();
});

test('al borrar un ítem se cancela su aviso', async () => {
  const id = useKitStore.getState().agregarItem({ nombre: 'Gasa', cantidad: 1, fechaVencimiento: enDias(60) });
  await borrarItem(id);
  expect(cancelar).toHaveBeenCalledWith(id);
  expect(useKitStore.getState().items).toHaveLength(0);
});

test('ítem vigente: aviso a las 9:00 del día en que entra en la ventana', async () => {
  await sincronizarAviso({ id: 'a', nombre: 'Gasa', cantidad: 1, fechaVencimiento: enDias(60) }, ahora);
  const { date } = programar.mock.calls[0][0].trigger;
  expect(date).toEqual(new Date(2026, 0, 10 + 30, 9, 0, 0, 0));
});

test('ítem dentro de la ventana: aviso inmediato una sola vez', async () => {
  const id = useKitStore.getState().agregarItem({ nombre: 'Alcohol', cantidad: 1, fechaVencimiento: enDias(10) });
  const item = () => useKitStore.getState().items[0];
  await sincronizarAviso(item(), ahora);
  await sincronizarAviso(item(), ahora);
  expect(programar).toHaveBeenCalledTimes(1);
  expect(programar.mock.calls[0][0]).toMatchObject({ identifier: id, trigger: null });
});

test('ítem vencido o sin fecha: no se programa nada', async () => {
  await sincronizarAviso({ id: 'a', nombre: 'A', cantidad: 1, fechaVencimiento: enDias(-1) }, ahora);
  await sincronizarAviso({ id: 'b', nombre: 'B', cantidad: 1 }, ahora);
  expect(programar).not.toHaveBeenCalled();
});

test('probar aviso: ítem que vence mañana y notificación en 10 s', async () => {
  await probarAviso(ahora);
  expect(useKitStore.getState().items[0].fechaVencimiento).toBe(enDias(1));
  expect(programar.mock.calls[0][0].trigger).toMatchObject({ type: 'timeInterval', seconds: 10 });
});
