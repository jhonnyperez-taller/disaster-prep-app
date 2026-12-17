import { PermissionsAndroid, Platform, type Permission } from 'react-native';
import { BleManager, State } from 'react-native-ble-plx';

import { detenerAnuncio, iniciarAnuncio, soportaAnuncio } from '../../modules/alerta-verde-advertiser';
import {
  COMPANY_ID,
  SERVICIO_UUID,
  codificarAnuncio,
  decodificarFabricante,
  nuevoIdEfimero,
  registrarVisto,
  type Estado,
  type Vistos,
} from './anuncioBle';

const P = PermissionsAndroid.PERMISSIONS;

// Android 12+: permisos BLUETOOTH_*; Android 8 a 11: ubicación.
const nuevo = Platform.OS === 'android' && Platform.Version >= 31;
const permisosEscaneo = () => (nuevo ? [P.BLUETOOTH_SCAN, P.BLUETOOTH_CONNECT] : [P.ACCESS_FINE_LOCATION]);

// escanear es imprescindible; sin anunciar la detección sigue funcionando. Antes de Android 12 anunciar no pide permiso.
export type Permisos = { escanear: boolean; anunciar: boolean };

export async function tienePermisos(): Promise<Permisos> {
  const [escanear, anunciar] = await Promise.all([
    Promise.all(permisosEscaneo().map((p) => PermissionsAndroid.check(p))).then((r) => r.every(Boolean)),
    nuevo ? PermissionsAndroid.check(P.BLUETOOTH_ADVERTISE) : true,
  ]);
  return { escanear, anunciar };
}

export async function pedirPermisos(): Promise<Permisos> {
  const r = await PermissionsAndroid.requestMultiple(nuevo ? [...permisosEscaneo(), P.BLUETOOTH_ADVERTISE] : permisosEscaneo());
  const ok = (p: Permission) => r[p] === PermissionsAndroid.RESULTS.GRANTED;
  return { escanear: permisosEscaneo().every(ok), anunciar: !nuevo || ok(P.BLUETOOTH_ADVERTISE) };
}

export type Problema = 'bluetoothApagado' | 'sinAnuncio' | 'errorEscaneo';

type Opciones = {
  grupo: string; // hash corto del código de grupo
  persona: string; // referencia de la persona («soy yo») o SIN_PERSONA
  anunciar: boolean; // false si falta el permiso de anunciar
  estado: Estado;
  onVistos: (vistos: Vistos) => void;
  onProblema: (problemas: Problema[]) => void;
};

// Anuncia y escanea hasta que se llame a detener(). Si no puede anunciar, sigue escaneando.
export function iniciarDeteccion({ grupo, persona, anunciar: puedeAnunciar, estado, onVistos, onProblema }: Opciones) {
  const id = nuevoIdEfimero(); // nuevo en cada sesión
  const manager = new BleManager();
  let vistos: Vistos = {};
  let actual = estado;
  let sinAnuncio = false;
  let apagado = false;
  let errorEscaneo = false;

  const avisar = () =>
    onProblema([
      ...(apagado ? (['bluetoothApagado'] as const) : []),
      ...(sinAnuncio && !apagado ? (['sinAnuncio'] as const) : []),
      ...(errorEscaneo && !apagado ? (['errorEscaneo'] as const) : []),
    ]);

  const anunciar = () => {
    sinAnuncio = !puedeAnunciar || !soportaAnuncio();
    if (sinAnuncio) return avisar();
    iniciarAnuncio(SERVICIO_UUID, COMPANY_ID, codificarAnuncio({ grupo, persona, id, estado: actual })).then(
      () => {
        sinAnuncio = false;
        avisar();
      },
      () => {
        sinAnuncio = true;
        avisar();
      },
    );
  };

  const escanear = () => {
    errorEscaneo = false;
    manager.startDeviceScan([SERVICIO_UUID], { allowDuplicates: true }, (error, dispositivo) => {
      if (error) {
        errorEscaneo = true;
        return avisar();
      }
      const a = decodificarFabricante(dispositivo?.manufacturerData ?? null);
      if (!a || a.grupo !== grupo || a.id === id || dispositivo?.rssi == null) return;
      vistos = registrarVisto(vistos, a, dispositivo.rssi, Date.now());
      onVistos(vistos);
    });
  };

  const suscripcion = manager.onStateChange((s) => {
    apagado = s !== State.PoweredOn;
    if (apagado) {
      manager.stopDeviceScan();
      detenerAnuncio().catch(() => {});
      return avisar();
    }
    escanear();
    anunciar();
  }, true);

  return {
    cambiarEstado(nuevo: Estado) {
      actual = nuevo;
      if (!apagado) anunciar();
    },
    detener() {
      suscripcion.remove();
      manager.stopDeviceScan();
      detenerAnuncio().catch(() => {});
      manager.destroy();
    },
  };
}
