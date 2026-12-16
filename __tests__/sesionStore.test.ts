import AsyncStorage from '@react-native-async-storage/async-storage';

import { formatearTiempo, segundosTranscurridos, useSesionStore } from '../src/storage/sesionStore';

beforeEach(async () => {
  useSesionStore.setState({ sesion: null });
  await AsyncStorage.clear();
});

test('reabrir un minuto después da cerca de 01:00 con la hora persistida', async () => {
  const activada = Date.parse('2026-01-10T12:00:00.000Z');
  useSesionStore.getState().iniciar('sismo', false, activada);
  // Simula cerrar la app: se pierde la memoria, queda lo guardado en disco.
  const guardado = await AsyncStorage.getItem('alertaverde:sesion');
  useSesionStore.setState({ sesion: null });
  await AsyncStorage.setItem('alertaverde:sesion', guardado!);
  await useSesionStore.persist.rehydrate();
  const { sesion } = useSesionStore.getState();
  expect(sesion).toEqual({ tipo: 'sismo', activadaEn: activada, simulacro: false });
  const s = segundosTranscurridos(sesion!.activadaEn, activada + 60_000);
  expect(s).toBe(60);
  expect(formatearTiempo(s)).toBe('01:00');
});

test('formato mm:ss y hh:mm:ss; nunca negativo', () => {
  expect(formatearTiempo(0)).toBe('00:00');
  expect(formatearTiempo(3599)).toBe('59:59');
  expect(formatearTiempo(3661)).toBe('01:01:01');
  expect(segundosTranscurridos(1000, 0)).toBe(0);
});

test('terminar borra la sesión', () => {
  useSesionStore.getState().iniciar('incendio', true, 1);
  useSesionStore.getState().terminar();
  expect(useSesionStore.getState().sesion).toBeNull();
});
