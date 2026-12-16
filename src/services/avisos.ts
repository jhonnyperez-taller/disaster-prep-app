import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { t } from '../i18n';
import { useKitStore } from '../storage/kitStore';
import type { KitItem } from '../storage/tipos';
import { estadoItem, VENTANA_DIAS } from './vencimiento';

const CANAL = 'vencimientos';
export const ID_ITEM_PRUEBA = 'prueba-vencimiento';
const DIA_MS = 24 * 60 * 60 * 1000;

export async function configurarNotificaciones(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: t('botiquin.aviso.canal'),
      importance: AndroidImportance.HIGH,
    });
  }
}

export async function permisoConcedido(): Promise<boolean | null> {
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  return granted ? true : canAskAgain ? null : false;
}

export async function pedirPermiso(): Promise<boolean> {
  return (await Notifications.requestPermissionsAsync()).granted;
}

const contenido = (nombre: string) => ({
  title: t('botiquin.aviso.titulo'),
  body: t('botiquin.aviso.cuerpo').replace('{nombre}', nombre),
});

// (Re)programa el aviso de un ítem: se cancela el anterior y se calcula de nuevo.
export async function sincronizarAviso(item: KitItem, ahora: Date = new Date()): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(item.id);
  const fecha = item.fechaVencimiento;
  if (!fecha || item.id === ID_ITEM_PRUEBA) return;
  const estado = estadoItem(fecha, ahora);
  if (estado === 'vencido') return;
  if (estado === 'vigente') {
    // 9:00 del día en que el ítem entra en la ventana de 30 días.
    const entrada = new Date(new Date(fecha).getTime() - VENTANA_DIAS * DIA_MS);
    entrada.setHours(9, 0, 0, 0);
    await Notifications.scheduleNotificationAsync({
      identifier: item.id,
      content: contenido(item.nombre),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: entrada, channelId: CANAL },
    });
    return;
  }
  if (item.avisado === fecha) return;
  await Notifications.scheduleNotificationAsync({
    identifier: item.id,
    content: contenido(item.nombre),
    trigger: null,
  });
  useKitStore.getState().actualizarItem(item.id, { avisado: fecha });
}

export async function sincronizarTodos(items: KitItem[], ahora: Date = new Date()): Promise<void> {
  for (const item of items) await sincronizarAviso(item, ahora);
}

export async function borrarItem(id: string): Promise<void> {
  useKitStore.getState().eliminarItem(id);
  await Notifications.cancelScheduledNotificationAsync(id);
}

// Demo: ítem que vence mañana y su aviso en ~10 s (el ítem se marca como avisado para no duplicarlo).
export async function probarAviso(ahora: Date = new Date()): Promise<void> {
  const fecha = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 12).toISOString();
  const { items, actualizarItem } = useKitStore.getState();
  const nombre = t('botiquin.aviso.pruebaNombre');
  const datos = { nombre, cantidad: 1, fechaVencimiento: fecha, avisado: fecha };
  if (items.some((i) => i.id === ID_ITEM_PRUEBA)) actualizarItem(ID_ITEM_PRUEBA, datos);
  else useKitStore.setState((s) => ({ items: [...s.items, { id: ID_ITEM_PRUEBA, ...datos }] }));
  await Notifications.scheduleNotificationAsync({
    identifier: ID_ITEM_PRUEBA,
    content: contenido(nombre),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, channelId: CANAL },
  });
}
