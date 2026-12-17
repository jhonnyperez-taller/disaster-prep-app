import DateTimePicker from '@react-native-community/datetimepicker';
import { CircleCheck, CircleSlash, OctagonAlert, TriangleAlert } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton } from '../components/Boton';
import { Encabezado } from '../components/Encabezado';
import { Pantalla } from '../components/Pantalla';
import { OBJETIVO_TACTIL_MIN, temaNormal as tema } from '../components/tema';
import { t } from '../i18n';
import {
  borrarItem,
  configurarNotificaciones,
  pedirPermiso,
  permisoConcedido,
  probarAviso,
  sincronizarAviso,
  sincronizarTodos,
} from '../services/avisos';
import { estadoItem, type EstadoItem } from '../services/vencimiento';
import { useKitStore } from '../storage/kitStore';
import type { KitItem } from '../storage/tipos';

const ORDEN: Record<EstadoItem, number> = { vencido: 0, porVencer: 1, vigente: 2, sinVencimiento: 2 };
const ICONO: Record<EstadoItem, LucideIcon> = {
  vigente: CircleCheck,
  porVencer: TriangleAlert,
  vencido: OctagonAlert,
  sinVencimiento: CircleSlash,
};
const COLOR: Record<EstadoItem, string> = { vigente: tema.acento, porVencer: tema.aviso, vencido: tema.peligro, sinVencimiento: tema.textoSuave };

const PLANTILLA = ['venda', 'gasa', 'alcohol', 'linterna', 'agua', 'pilas', 'silbato', 'medicinas'] as const;

// Mediodía local: el día elegido no cambia al pasar a UTC.
const aIso = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).toISOString();
const fechaLegible = (iso: string) => new Date(iso).toLocaleDateString('es');

export default function Botiquin() {
  const items = useKitStore((s) => s.items);
  const [editando, setEditando] = useState<KitItem | 'nuevo' | null>(null);
  const [permiso, setPermiso] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    configurarNotificaciones()
      .then(permisoConcedido)
      .then((p) => {
        setPermiso(p);
        if (p) sincronizarTodos(useKitStore.getState().items);
      });
  }, []);

  const hayFormulario = editando !== null;
  // Atrás de Android: del formulario a la lista; al salir de la pestaña también se cierra.
  useFocusEffect(
    useCallback(() => {
      if (!hayFormulario) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        setEditando(null);
        return true;
      });
      return () => sub.remove();
    }, [hayFormulario]),
  );
  useFocusEffect(useCallback(() => () => setEditando(null), []));

  const ahora = new Date();
  const ordenados = [...items].sort(
    (a, b) => ORDEN[estadoItem(a.fechaVencimiento, ahora)] - ORDEN[estadoItem(b.fechaVencimiento, ahora)],
  );

  const guardar = async (item: KitItem) => {
    if (permiso) await sincronizarAviso(item);
  };

  const activarAvisos = async () => {
    const concedido = await pedirPermiso();
    setPermiso(concedido);
    if (concedido) await sincronizarTodos(useKitStore.getState().items);
  };

  const anadirPlantilla = async () => {
    const { items: actuales, agregarItem } = useKitStore.getState();
    for (const clave of PLANTILLA) {
      const nombre = t(`demo.botiquin.${clave}`);
      if (!actuales.some((i) => i.nombre === nombre)) agregarItem({ nombre, cantidad: 1 });
    }
  };

  const probar = async () => {
    if (!permiso && !(await pedirPermiso())) {
      setPermiso(false);
      return;
    }
    setPermiso(true);
    await probarAviso();
    setAviso(t('botiquin.avisoProgramado'));
  };

  if (editando) {
    return (
      <Formulario
        item={editando === 'nuevo' ? undefined : editando}
        onCerrar={() => setEditando(null)}
        onGuardado={guardar}
      />
    );
  }

  return (
    <Pantalla>
      <Encabezado titulo={t('botiquin.titulo')} />
      {permiso === null ? (
        <View style={styles.caja}>
          <Text style={styles.texto}>{t('botiquin.permiso.explicacion')}</Text>
          <Boton titulo={t('botiquin.permiso.activar')} onPress={activarAvisos} />
        </View>
      ) : null}
      {permiso === false ? <Text style={styles.suave}>{t('botiquin.permiso.denegado')}</Text> : null}
      <Boton titulo={t('botiquin.anadir')} onPress={() => setEditando('nuevo')} />
      <Boton titulo={t('botiquin.plantilla')} onPress={anadirPlantilla} />
      {ordenados.length === 0 ? <Text style={styles.suave}>{t('botiquin.vacio')}</Text> : null}
      {ordenados.map((item) => {
        const estado = estadoItem(item.fechaVencimiento, ahora);
        const estadoTexto = estado === 'sinVencimiento' ? t('botiquin.sinVencimiento') : t(`botiquin.estado.${estado}`);
        const fecha = item.fechaVencimiento ? `${t('botiquin.vence')} ${fechaLegible(item.fechaVencimiento)}` : t('botiquin.sinVencimiento');
        const IconoEstado = ICONO[estado];
        const detalle = `${t('botiquin.cantidad')}: ${item.cantidad}${item.unidad ? ` ${item.unidad}` : ''} · ${fecha}`;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${item.nombre}. ${detalle}. ${estadoTexto}. ${t('botiquin.editar')}`}
            onPress={() => setEditando(item)}
            style={[styles.fila, { borderColor: COLOR[estado] }]}
          >
            <View style={styles.filaTexto}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text style={styles.suave}>{detalle}</Text>
            </View>
            <View style={styles.estadoFila}>
              <IconoEstado size={18} color={COLOR[estado]} aria-hidden />
              <Text style={[styles.estado, { color: COLOR[estado] }]}>{estadoTexto}</Text>
            </View>
          </Pressable>
        );
      })}
      <Boton titulo={t('botiquin.probarAviso')} onPress={probar} />
      {aviso ? <Text style={styles.suave}>{aviso}</Text> : null}
    </Pantalla>
  );
}

function Formulario({
  item,
  onCerrar,
  onGuardado,
}: {
  item?: KitItem;
  onCerrar: () => void;
  onGuardado: (item: KitItem) => Promise<void>;
}) {
  const [nombre, setNombre] = useState(item?.nombre ?? '');
  const [cantidad, setCantidad] = useState(String(item?.cantidad ?? 1));
  const [fecha, setFecha] = useState(item?.fechaVencimiento);
  const [selector, setSelector] = useState(false);
  const [error, setError] = useState('');

  const guardar = async () => {
    const n = Number(cantidad.replace(',', '.'));
    if (!nombre.trim()) return setError(t('botiquin.form.errorNombre'));
    if (cantidad.trim() === '' || !Number.isFinite(n) || n < 0) return setError(t('botiquin.form.errorCantidad'));
    const { agregarItem, actualizarItem } = useKitStore.getState();
    const cambios = { nombre: nombre.trim(), cantidad: n, fechaVencimiento: fecha };
    const id = item ? item.id : agregarItem(cambios);
    if (item) actualizarItem(id, cambios);
    await onGuardado(useKitStore.getState().items.find((i) => i.id === id)!);
    onCerrar();
  };

  const borrar = () => {
    if (!item) return;
    Alert.alert(t('botiquin.form.borrarTitulo'), `${item.nombre}. ${t('botiquin.form.borrarAviso')}`, [
      { text: t('botiquin.form.cancelar'), style: 'cancel' },
      {
        text: t('botiquin.form.borrar'),
        style: 'destructive',
        onPress: async () => {
          await borrarItem(item.id);
          onCerrar();
        },
      },
    ]);
  };

  return (
    <Pantalla>
      <Encabezado titulo={item ? item.nombre : t('botiquin.anadir')} />
      <Text style={styles.texto}>{t('botiquin.form.nombre')}</Text>
      <TextInput
        accessibilityLabel={t('botiquin.form.nombre')}
        value={nombre}
        onChangeText={setNombre}
        style={styles.input}
      />
      <Text style={styles.texto}>{t('botiquin.form.cantidad')}</Text>
      <TextInput
        accessibilityLabel={t('botiquin.form.cantidad')}
        value={cantidad}
        onChangeText={setCantidad}
        keyboardType="numeric"
        style={styles.input}
      />
      <Text style={styles.texto}>
        {t('botiquin.form.fecha')}: {fecha ? fechaLegible(fecha) : t('botiquin.sinVencimiento')}
      </Text>
      <Boton titulo={t('botiquin.form.elegirFecha')} onPress={() => setSelector(true)} />
      {fecha ? <Boton titulo={t('botiquin.form.quitarFecha')} onPress={() => setFecha(undefined)} /> : null}
      {selector ? (
        <DateTimePicker
          value={fecha ? new Date(fecha) : new Date()}
          mode="date"
          onChange={(e, d) => {
            setSelector(false);
            if (e.type === 'set' && d) setFecha(aIso(d));
          }}
        />
      ) : null}
      {error ? <Text style={[styles.texto, { color: COLOR.vencido }]}>{error}</Text> : null}
      <Boton titulo={t('botiquin.form.guardar')} onPress={guardar} />
      <Boton titulo={t('botiquin.form.cancelar')} onPress={onCerrar} variante="secundario" />
      {item ? <Boton titulo={t('botiquin.form.borrar')} onPress={borrar} variante="peligro" /> : null}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  caja: { borderWidth: 1, borderColor: tema.aviso, borderRadius: tema.radios.s, padding: tema.espaciado.m, gap: tema.espaciado.m },
  texto: { color: tema.texto, fontSize: tema.tipografia.cuerpo },
  suave: { color: tema.textoSuave, fontSize: tema.tipografia.pequeno },
  fila: {
    minHeight: OBJETIVO_TACTIL_MIN,
    borderWidth: 1,
    borderRadius: tema.radios.s,
    padding: tema.espaciado.m,
    backgroundColor: tema.superficie,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tema.espaciado.s,
  },
  filaTexto: { flex: 1 },
  nombre: { color: tema.texto, fontSize: tema.tipografia.subtitulo, fontWeight: '600' },
  estadoFila: { flexDirection: 'row', alignItems: 'center', gap: tema.espaciado.xs },
  estado: { fontSize: tema.tipografia.pequeno, fontWeight: '700' },
  input: {
    minHeight: OBJETIVO_TACTIL_MIN,
    borderWidth: 1,
    borderColor: tema.borde,
    borderRadius: tema.radios.s,
    paddingHorizontal: tema.espaciado.m,
    color: tema.texto,
    backgroundColor: tema.superficie,
    fontSize: tema.tipografia.cuerpo,
  },
});
