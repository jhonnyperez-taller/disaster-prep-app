import { useRoute, type RouteProp } from '@react-navigation/native';
import { useKeepAwake } from 'expo-keep-awake';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Pantalla } from '../components/Pantalla';
import { temaNormal as tema } from '../components/tema';
import { rellenar, t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';
import { usePlanStore } from '../storage/planStore';
import { contenidoQr } from '../storage/qrCheckin';

export default function MiQr() {
  const { personaId } = useRoute<RouteProp<RootStackParamList, 'MiQr'>>().params;
  const plan = usePlanStore((s) => s.plan);
  const persona = plan?.personas.find((p) => p.id === personaId);
  const { width } = useWindowDimensions();
  useKeepAwake();
  if (!plan || !persona) return <Pantalla><Text style={{ color: tema.texto }}>{t('checkIn.errorPersonaBorrada')}</Text></Pantalla>;
  return (
    <Pantalla>
      <View style={styles.centro}>
        <Text style={styles.nombre}>{persona.nombre}</Text>
        <Text style={{ color: tema.textoSuave, fontSize: tema.tipografia.subtitulo }}>{persona.rol}</Text>
        <View accessible accessibilityLabel={rellenar(t('checkIn.qrDe'), { nombre: persona.nombre })} style={styles.marco}>
          <QRCode value={contenidoQr(plan.id, persona.id)} size={width - 80} backgroundColor="#FFFFFF" color="#000000" />
        </View>
      </View>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: 'center', gap: tema.espaciado.m, paddingTop: tema.espaciado.m },
  nombre: { color: tema.texto, fontSize: tema.tipografia.titulo, fontWeight: '700' },
  marco: { backgroundColor: '#FFFFFF', padding: tema.espaciado.l, borderRadius: tema.radios.m },
});
