import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, StyleSheet, Text, View } from 'react-native';

import { Boton } from '../components/Boton';
import { Encabezado } from '../components/Encabezado';
import { Pantalla } from '../components/Pantalla';
import { temaNormal } from '../components/tema';
import { Tarjeta } from '../components/Tarjeta';
import { rellenar, t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';
import {
  SIN_PERSONA,
  categoriaDistancia,
  hashGrupo,
  personaPorRef,
  refPersona,
  vigentes,
  type Estado,
  type Vistos,
} from '../services/anuncioBle';
import { iniciarDeteccion, pedirPermisos, tienePermisos, type Permisos, type Problema } from '../services/deteccionBle';
import { nuevoCodigoGrupo } from '../storage/grupo';
import { usePlanStore } from '../storage/planStore';
import { useYoStore } from '../storage/yoStore';

const tema = temaNormal;
const ORDEN = { muyCerca: 0, cerca: 1, lejos: 2 };

export default function CercaDeMi() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const plan = usePlanStore((s) => s.plan);
  const yo = useYoStore((s) => s.personaId);
  const codigo = plan?.codigoGrupo;
  const [permiso, setPermiso] = useState<'pendiente' | 'si' | 'no'>('pendiente');
  const [puedeAnunciar, setPuedeAnunciar] = useState(true);
  const [sinElegir, setSinElegir] = useState(false); // «Todavía no»: no se vuelve a preguntar en esta visita
  const [activa, setActiva] = useState(false);
  const [estado, setEstado] = useState<Estado>('bien');
  const [vistos, setVistos] = useState<Vistos>({});
  const [ahora, setAhora] = useState(() => Date.now());
  const [problemas, setProblemas] = useState<Problema[]>([]);
  const deteccion = useRef<ReturnType<typeof iniciarDeteccion> | null>(null);

  // Planes anteriores a la Fase 2: se les asigna un código la primera vez que entran aquí.
  useEffect(() => {
    if (plan && !codigo) usePlanStore.getState().actualizarPlan({ codigoGrupo: nuevoCodigoGrupo() });
  }, [plan, codigo]);

  const aplicarPermisos = useCallback((p: Permisos) => {
    setPuedeAnunciar(p.anunciar);
    setPermiso((previo) => (p.escanear ? 'si' : previo === 'si' ? 'no' : previo));
  }, []);

  useEffect(() => {
    tienePermisos().then(aplicarPermisos);
  }, [aplicarPermisos]);

  const detener = useCallback(() => {
    deteccion.current?.detener();
    deteccion.current = null;
    setActiva(false);
    setVistos({});
  }, []);

  // Ahorro de batería: se detiene al salir de la pantalla y con la app en segundo plano.
  useFocusEffect(useCallback(() => detener, [detener]));
  useEffect(() => {
    // Al volver de Ajustes se revisan de nuevo los permisos.
    const s = AppState.addEventListener('change', (e) => (e === 'active' ? tienePermisos().then(aplicarPermisos) : detener()));
    return () => s.remove();
  }, [detener, aplicarPermisos]);

  // Refresca la lista para que los dispositivos que dejan de verse salgan tras 30 s.
  useEffect(() => {
    if (!activa) return;
    const i = setInterval(() => setAhora(Date.now()), 2000);
    return () => clearInterval(i);
  }, [activa]);

  if (!plan || !codigo) {
    return (
      <Pantalla>
        <Encabezado titulo={t('cercaDeMi.titulo')} />
        <Text style={{ color: tema.textoSuave, fontSize: tema.tipografia.cuerpo }}>{t('cercaDeMi.sinPlan')}</Text>
        <Boton titulo={t('cercaDeMi.irAPlan')} onPress={() => navigation.navigate('Tabs', { screen: 'Plan' })} />
      </Pantalla>
    );
  }

  if (!yo && !sinElegir && plan.personas.length > 0) {
    return (
      <Pantalla>
        <Encabezado titulo={t('cercaDeMi.quienEres')} subtitulo={t('cercaDeMi.quienEresAyuda')} />
        {plan.personas.map((p) => (
          <Boton key={p.id} variante="secundario" titulo={p.nombre} onPress={() => useYoStore.getState().elegir(p.id)} />
        ))}
        <Boton variante="fantasma" titulo={t('cercaDeMi.todaviaNo')} onPress={() => setSinElegir(true)} />
      </Pantalla>
    );
  }

  const pedir = async () => {
    const p = await pedirPermisos();
    setPuedeAnunciar(p.anunciar);
    setPermiso(p.escanear ? 'si' : 'no');
  };

  if (permiso !== 'si') {
    return (
      <Pantalla>
        <Encabezado titulo={t('cercaDeMi.titulo')} />
        <Text style={{ color: tema.texto, fontSize: tema.tipografia.cuerpo }}>
          {permiso === 'no' ? t('cercaDeMi.permisoNegado') : t('cercaDeMi.explicacion')}
        </Text>
        {permiso === 'no' ? (
          <Boton titulo={t('cercaDeMi.ajustes')} onPress={() => Linking.openSettings()} />
        ) : (
          <Boton titulo={t('cercaDeMi.continuar')} onPress={pedir} />
        )}
      </Pantalla>
    );
  }

  const iniciar = () => {
    setVistos({});
    setProblemas([]);
    deteccion.current = iniciarDeteccion({
      grupo: hashGrupo(codigo),
      persona: yo && plan.personas.some((p) => p.id === yo) ? refPersona(yo) : SIN_PERSONA,
      anunciar: puedeAnunciar,
      estado,
      onVistos: setVistos,
      onProblema: setProblemas,
    });
    setActiva(true);
  };

  const cambiarEstado = (e: Estado) => {
    setEstado(e);
    deteccion.current?.cambiarEstado(e);
  };

  const cerca = vigentes(vistos, ahora)
    .map((v) => ({ ...v, distancia: categoriaDistancia(v.rssi) }))
    .sort((a, b) => ORDEN[a.distancia] - ORDEN[b.distancia]);

  const opcion = (e: Estado) => (
    <Boton
      key={e}
      variante={estado === e ? 'principal' : 'secundario'}
      titulo={t(`cercaDeMi.${e}`)}
      accessibilityLabel={`${t('cercaDeMi.miEstado')}: ${t(`cercaDeMi.${e}`)}`}
      onPress={() => cambiarEstado(e)}
    />
  );

  return (
    <Pantalla>
      <Encabezado
        titulo={
          !activa
            ? t('cercaDeMi.titulo')
            : cerca.length === 1
              ? t('cercaDeMi.cantidadUna')
              : rellenar(t('cercaDeMi.cantidad'), { n: cerca.length })
        }
        subtitulo={t('cercaDeMi.aproximada')}
      />
      {problemas.map((p) => (
        <Text key={p} accessibilityRole="alert" style={{ color: tema.aviso, fontSize: tema.tipografia.cuerpo, fontWeight: '600' }}>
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
          titulo={personaPorRef(plan.personas, v.persona)?.nombre ?? t('cercaDeMi.alguien')}
          descripcion={`${t(v.estado === 'ayuda' ? 'cercaDeMi.vistoAyuda' : 'cercaDeMi.vistoBien')} · ${t(`cercaDeMi.${v.distancia}`)}`}
        />
      ))}

      <Text accessibilityRole="header" style={styles.seccion}>{t('cercaDeMi.grupo')}</Text>
      <Text style={{ color: tema.texto, fontSize: tema.tipografia.subtitulo }}>{rellenar(t('cercaDeMi.codigo'), { codigo })}</Text>
      <Text style={{ color: tema.textoSuave, fontSize: tema.tipografia.cuerpo }}>{t('cercaDeMi.comoUnirse')}</Text>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: tema.espaciado.m, flexWrap: 'wrap' },
  seccion: { color: tema.texto, fontSize: tema.tipografia.seccion, fontWeight: '700', marginTop: tema.espaciado.m },
});
