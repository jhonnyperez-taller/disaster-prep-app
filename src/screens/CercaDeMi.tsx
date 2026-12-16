import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Boton } from '../components/Boton';
import { Campo } from '../components/Campo';
import { Encabezado } from '../components/Encabezado';
import { EscanerQr } from '../components/EscanerQr';
import { Pantalla } from '../components/Pantalla';
import { temaNormal } from '../components/tema';
import { Tarjeta } from '../components/Tarjeta';
import { rellenar, t } from '../i18n';
import { categoriaDistancia, hashGrupo, vigentes, type Estado, type Vistos } from '../services/anuncioBle';
import { iniciarDeteccion, pedirPermisos, tienePermisos, type Problema } from '../services/deteccionBle';
import { analizarQrGrupo, contenidoQrGrupo, normalizarCodigo, nuevoCodigoGrupo } from '../storage/grupo';
import { usePlanStore } from '../storage/planStore';

const tema = temaNormal;
const claro = { ...tema, acento: tema.superficie, textoSobreAcento: tema.texto };
const ORDEN = { muyCerca: 0, cerca: 1, lejos: 2 };

export default function CercaDeMi() {
  const plan = usePlanStore((s) => s.plan);
  const codigo = plan?.codigoGrupo;
  const [permiso, setPermiso] = useState<'pendiente' | 'si' | 'no'>('pendiente');
  const [activa, setActiva] = useState(false);
  const [estado, setEstado] = useState<Estado>('bien');
  const [vistos, setVistos] = useState<Vistos>({});
  const [ahora, setAhora] = useState(() => Date.now());
  const [problemas, setProblemas] = useState<Problema[]>([]);
  const [escaneando, setEscaneando] = useState(false);
  const [texto, setTexto] = useState('');
  const [mensaje, setMensaje] = useState<{ texto: string; error: boolean } | null>(null);
  const deteccion = useRef<ReturnType<typeof iniciarDeteccion> | null>(null);

  // Planes anteriores a la Fase 2: se les asigna un código la primera vez que entran aquí.
  useEffect(() => {
    if (plan && !codigo) usePlanStore.getState().actualizarPlan({ codigoGrupo: nuevoCodigoGrupo() });
  }, [plan, codigo]);

  useEffect(() => {
    tienePermisos().then((ok) => ok && setPermiso('si'));
  }, []);

  const detener = useCallback(() => {
    deteccion.current?.detener();
    deteccion.current = null;
    setActiva(false);
  }, []);

  // Ahorro de batería: se detiene al salir de la pantalla y con la app en segundo plano.
  useFocusEffect(useCallback(() => detener, [detener]));
  useEffect(() => {
    const s = AppState.addEventListener('change', (e) => e !== 'active' && detener());
    return () => s.remove();
  }, [detener]);

  // Refresca la lista para que los dispositivos que dejan de verse salgan tras 30 s.
  useEffect(() => {
    if (!activa) return;
    const i = setInterval(() => setAhora(Date.now()), 2000);
    return () => clearInterval(i);
  }, [activa]);

  if (!plan || !codigo) {
    return (
      <Pantalla>
        <Text style={{ color: tema.textoSuave, fontSize: 16 }}>{t('cercaDeMi.sinPlan')}</Text>
      </Pantalla>
    );
  }

  const pedir = async () => setPermiso((await pedirPermisos()) ? 'si' : 'no');

  if (permiso !== 'si') {
    return (
      <Pantalla>
        <Encabezado titulo={t('cercaDeMi.titulo')} />
        <Text style={{ color: tema.texto, fontSize: 16 }}>
          {permiso === 'no' ? t('cercaDeMi.permisoNegado') : t('cercaDeMi.explicacion')}
        </Text>
        <Boton titulo={t('cercaDeMi.continuar')} onPress={pedir} />
        {permiso === 'no' ? <Boton tema={claro} titulo={t('cercaDeMi.ajustes')} onPress={() => Linking.openSettings()} /> : null}
      </Pantalla>
    );
  }

  const iniciar = () => {
    setVistos({});
    setProblemas([]);
    deteccion.current = iniciarDeteccion({ grupo: hashGrupo(codigo), estado, onVistos: setVistos, onProblema: setProblemas });
    setActiva(true);
  };

  const cambiarEstado = (e: Estado) => {
    setEstado(e);
    deteccion.current?.cambiarEstado(e);
  };

  const unirse = (nuevo: string | null, error: string) => {
    setEscaneando(false);
    if (!nuevo) return setMensaje({ texto: error, error: true });
    detener();
    usePlanStore.getState().actualizarPlan({ codigoGrupo: nuevo });
    setTexto('');
    setMensaje({ texto: t('cercaDeMi.unido'), error: false });
  };

  const cerca = vigentes(vistos, ahora)
    .map((v) => ({ ...v, distancia: categoriaDistancia(v.rssi) }))
    .sort((a, b) => ORDEN[a.distancia] - ORDEN[b.distancia]);

  const opcion = (e: Estado) => (
    <Boton
      key={e}
      tema={estado === e ? tema : claro}
      titulo={t(`cercaDeMi.${e}`)}
      accessibilityLabel={`${t('cercaDeMi.miEstado')}: ${t(`cercaDeMi.${e}`)}`}
      onPress={() => cambiarEstado(e)}
    />
  );

  return (
    <Pantalla>
      <Encabezado
        titulo={cerca.length === 1 ? t('cercaDeMi.cantidadUna') : rellenar(t('cercaDeMi.cantidad'), { n: cerca.length })}
        subtitulo={t('cercaDeMi.aproximada')}
      />
      {problemas.map((p) => (
        <Text key={p} accessibilityRole="alert" style={{ color: tema.aviso, fontSize: 16, fontWeight: '600' }}>
          {t(`cercaDeMi.${p}`)}
        </Text>
      ))}

      <Boton titulo={t(activa ? 'cercaDeMi.detener' : 'cercaDeMi.iniciar')} onPress={activa ? detener : iniciar} />
      <Text style={{ color: tema.textoSuave }}>{t(activa ? 'cercaDeMi.activa' : 'cercaDeMi.detenida')}</Text>

      <Text accessibilityRole="header" style={styles.seccion}>{t('cercaDeMi.miEstado')}</Text>
      <View style={styles.fila}>{(['bien', 'ayuda'] as Estado[]).map(opcion)}</View>

      {activa && cerca.length === 0 ? <Text style={{ color: tema.textoSuave }}>{t('cercaDeMi.nadie')}</Text> : null}
      {cerca.map((v) => (
        <Tarjeta
          key={v.id}
          titulo={`${t(`cercaDeMi.${v.estado}`)} · ${t(`cercaDeMi.${v.distancia}`)}`}
          descripcion={rellenar(t('cercaDeMi.dispositivo'), { id: v.id.slice(0, 4).toUpperCase() })}
        />
      ))}

      <Text accessibilityRole="header" style={styles.seccion}>{t('cercaDeMi.grupo')}</Text>
      <Text style={{ color: tema.texto, fontSize: 18 }}>{rellenar(t('cercaDeMi.codigo'), { codigo })}</Text>
      <View accessible accessibilityLabel={t('cercaDeMi.qrGrupo')} style={styles.marco}>
        <QRCode value={contenidoQrGrupo(codigo)} size={200} backgroundColor="#FFFFFF" color="#000000" />
      </View>

      <Text accessibilityRole="header" style={styles.seccion}>{t('cercaDeMi.unirse')}</Text>
      {escaneando ? (
        <EscanerQr onLeido={(c) => unirse(analizarQrGrupo(c), t('cercaDeMi.qrInvalido'))} onCerrar={() => setEscaneando(false)} />
      ) : (
        <Boton tema={claro} titulo={t('cercaDeMi.escanear')} onPress={() => { setMensaje(null); setEscaneando(true); }} />
      )}
      <Campo etiqueta={t('cercaDeMi.escribirCodigo')} valor={texto} onCambio={setTexto} />
      <Boton tema={claro} titulo={t('cercaDeMi.usarCodigo')} onPress={() => unirse(normalizarCodigo(texto), t('cercaDeMi.codigoInvalido'))} />
      {mensaje ? (
        <Text accessibilityRole="alert" style={{ color: mensaje.error ? tema.aviso : tema.acento, fontSize: 16, fontWeight: '600' }}>
          {mensaje.texto}
        </Text>
      ) : null}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  marco: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, alignSelf: 'center' },
  seccion: { color: tema.texto, fontSize: 20, fontWeight: '700', marginTop: 12 },
});
