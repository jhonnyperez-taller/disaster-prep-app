import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, Vibration, View } from 'react-native';

import { Boton } from '../components/Boton';
import { BotonMiQr } from '../components/BotonMiQr';
import { EscanerQr } from '../components/EscanerQr';
import { Encabezado } from '../components/Encabezado';
import { Pantalla } from '../components/Pantalla';
import { temaNormal } from '../components/tema';
import { Tarjeta } from '../components/Tarjeta';
import { rellenar, t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';
import { useCheckinStore } from '../storage/checkinStore';
import { usePlanStore } from '../storage/planStore';
import { analizarQr, filtrarLectura, type UltimaLectura } from '../storage/qrCheckin';

const tema = temaNormal;

const hora = (iso: string) => new Date(iso).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });

export default function CheckIn() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const plan = usePlanStore((s) => s.plan);
  const llegadas = useCheckinStore((s) => s.llegadas);
  const [escaneando, setEscaneando] = useState(false);
  const ultima = useRef<UltimaLectura>(null); // la cámara avisa varias veces del mismo QR
  const [mensaje, setMensaje] = useState<{ texto: string; error: boolean } | null>(null);

  if (!plan || plan.personas.length === 0) {
    return (
      <Pantalla>
        <Text style={{ color: tema.textoSuave, fontSize: tema.tipografia.cuerpo }}>{t('checkIn.sinPlan')}</Text>
        <Boton titulo={t('checkIn.irAPlan')} onPress={() => navigation.navigate('Tabs', { screen: 'Plan' })} />
      </Pantalla>
    );
  }

  const faltan = plan.personas.filter((p) => !llegadas[p.id]);
  const aSalvo = plan.personas.filter((p) => llegadas[p.id]);
  const store = useCheckinStore.getState();

  const alLeer = (contenido: string) => {
    const f = filtrarLectura(ultima.current, contenido);
    ultima.current = f.ultima;
    if (!f.procesar) return;
    const r = analizarQr(contenido, plan);
    if (!r.ok) {
      const texto = { formato: t('checkIn.errorFormato'), otroPlan: t('checkIn.errorOtroPlan'), personaBorrada: t('checkIn.errorPersonaBorrada') }[r.motivo];
      return setMensaje({ texto, error: true });
    }
    const yaEstaba = !!llegadas[r.persona.id];
    store.marcar(r.persona.id);
    Vibration.vibrate(yaEstaba ? 50 : 200);
    setMensaje({ texto: rellenar(t(yaEstaba ? 'checkIn.yaEstaba' : 'checkIn.leido'), { nombre: r.persona.nombre }), error: false });
  };

  const confirmar = (texto: string, accion: () => void) =>
    Alert.alert(texto, undefined, [
      { text: t('checkIn.cancelar'), style: 'cancel' },
      { text: t('checkIn.confirmar'), onPress: accion },
    ]);

  const fila = (p: (typeof plan.personas)[number], salvo: boolean) => (
    <View key={p.id} style={styles.item}>
      <Tarjeta titulo={p.nombre} descripcion={salvo ? rellenar(t('checkIn.llegada'), { hora: hora(llegadas[p.id]) }) : p.rol} />
      <View style={styles.fila}>
        <Boton
          variante="secundario"
          titulo={t('checkIn.miQr')}
          accessibilityLabel={`${t('checkIn.miQr')} ${p.nombre}`}
          onPress={() => navigation.navigate('MiQr', { personaId: p.id })}
        />
        <Boton
          variante="secundario"
          titulo={t(salvo ? 'checkIn.desmarcar' : 'checkIn.marcar')}
          accessibilityLabel={`${t(salvo ? 'checkIn.desmarcar' : 'checkIn.marcar')} ${p.nombre}`}
          onPress={() =>
            salvo
              ? confirmar(rellenar(t('checkIn.confirmarDesmarcar'), { nombre: p.nombre }), () => store.desmarcar(p.id))
              : confirmar(rellenar(t('checkIn.confirmarMarcar'), { nombre: p.nombre }), () => store.marcar(p.id))
          }
        />
      </View>
    </View>
  );

  return (
    <Pantalla>
      <Encabezado titulo={rellenar(t('checkIn.contador'), { n: aSalvo.length, m: plan.personas.length })} />
      {escaneando ? (
        <EscanerQr onLeido={alLeer} onCerrar={() => setEscaneando(false)} />
      ) : (
        <Boton grande titulo={t('checkIn.escanear')} onPress={() => { setMensaje(null); ultima.current = null; setEscaneando(true); }} />
      )}
      <BotonMiQr />
      {mensaje ? (
        <Text accessibilityRole="alert" style={{ color: mensaje.error ? tema.aviso : tema.acento, fontSize: tema.tipografia.subtitulo, fontWeight: '600' }}>
          {mensaje.texto}
        </Text>
      ) : null}

      <Text accessibilityRole="header" style={styles.seccion}>{t('checkIn.faltan')}</Text>
      {faltan.length === 0 ? <Text style={{ color: tema.textoSuave }}>{t('checkIn.nadieFalta')}</Text> : faltan.map((p) => fila(p, false))}

      <Text accessibilityRole="header" style={styles.seccion}>{t('checkIn.aSalvo')}</Text>
      {aSalvo.length === 0 ? <Text style={{ color: tema.textoSuave }}>{t('checkIn.nadieLlego')}</Text> : aSalvo.map((p) => fila(p, true))}

      <Boton
        variante="secundario"
        titulo={t('checkIn.reiniciar')}
        onPress={() => confirmar(`${t('checkIn.reiniciar')}. ${t('checkIn.confirmarReiniciar')}`, store.reiniciar)}
      />
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: tema.espaciado.m },
  item: { gap: tema.espaciado.s },
  seccion: { color: tema.texto, fontSize: tema.tipografia.seccion, fontWeight: '700', marginTop: tema.espaciado.m },
});
