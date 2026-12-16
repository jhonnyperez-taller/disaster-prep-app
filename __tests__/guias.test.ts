import AsyncStorage from '@react-native-async-storage/async-storage';

import { TIPOS_GUIA, cargarGuias, claveEstado, guiasOmitidas, obtenerGuia, obtenerGuias } from '../src/data/guias';
import { t } from '../src/i18n';
import { useGuiasStore } from '../src/storage/guiasStore';

test('los 5 JSON pasan la validación, con 5 pasos clave y estado borrador', () => {
  expect(guiasOmitidas()).toEqual([]);
  expect(obtenerGuias().map((g) => g.tipo).sort()).toEqual([...TIPOS_GUIA].sort());
  for (const g of obtenerGuias()) {
    expect(g.pasos_clave).toHaveLength(5);
    expect(g.estado).toBe('borrador');
    expect(obtenerGuia(g.tipo)).toBe(g);
  }
});

test('la insignia solo dice validado por Cruz Roja con estado validado', () => {
  expect(t(claveEstado('validado'))).toBe('Contenido validado por Cruz Roja');
  expect(t(claveEstado('borrador'))).toBe('Borrador en revisión');
});

test('un JSON con un campo obligatorio ausente se omite sin romper la carga', () => {
  const { fuente: _fuente, ...sinFuente } = obtenerGuia('sismo')!;
  const { guias, omitidas } = cargarGuias({ sismo: sinFuente, incendio: obtenerGuia('incendio') });
  expect(omitidas).toEqual(['sismo']);
  expect(guias.map((g) => g.tipo)).toEqual(['incendio']);
});

test('pasos_clave con menos de 5 textos invalida la guía', () => {
  const g = { ...obtenerGuia('sismo')!, pasos_clave: ['a', 'b'] };
  expect(cargarGuias({ sismo: g }).omitidas).toEqual(['sismo']);
});

test('el checklist se guarda por guía y paso, y se reinicia', async () => {
  await AsyncStorage.clear();
  const { alternarPaso, reiniciar } = useGuiasStore.getState();
  alternarPaso('sismo', 'sismo-antes-1');
  alternarPaso('incendio', 'incendio-antes-1');
  expect(JSON.parse((await AsyncStorage.getItem('alertaverde:guias'))!).state.progreso).toEqual({
    sismo: { 'sismo-antes-1': true },
    incendio: { 'incendio-antes-1': true },
  });
  alternarPaso('sismo', 'sismo-antes-1');
  expect(useGuiasStore.getState().progreso.sismo).toEqual({});
  alternarPaso('sismo', 'sismo-antes-1');
  reiniciar('sismo');
  expect(useGuiasStore.getState().progreso).toEqual({ incendio: { 'incendio-antes-1': true } });
});
