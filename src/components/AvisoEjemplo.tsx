import { Alert, StyleSheet, Text, View } from 'react-native';

import { t } from '../i18n';
import { borrarEjemplo, hayEjemplo } from '../storage/cargarDemo';
import { useKitStore } from '../storage/kitStore';
import { usePlanStore } from '../storage/planStore';
import { Boton } from './Boton';
import { temaNormal as tema } from './tema';

// Visible solo en teléfonos que aún tienen el plan o el botiquín de ejemplo.
export function AvisoEjemplo() {
  const plan = usePlanStore((s) => s.plan);
  const items = useKitStore((s) => s.items);
  if (!hayEjemplo(plan, items)) return null;
  const confirmar = () =>
    Alert.alert(t('ejemplo.confirmarTitulo'), t('ejemplo.confirmarAviso'), [
      { text: t('ejemplo.cancelar'), style: 'cancel' },
      { text: t('ejemplo.borrar'), style: 'destructive', onPress: () => void borrarEjemplo() },
    ]);
  return (
    <View accessibilityRole="alert" style={styles.caja}>
      <Text accessibilityRole="header" style={styles.titulo}>{t('ejemplo.titulo')}</Text>
      <Text style={styles.texto}>{t('ejemplo.aviso')}</Text>
      <Boton titulo={t('ejemplo.borrar')} onPress={confirmar} />
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { borderWidth: 1, borderColor: tema.aviso, borderRadius: tema.radios.s, padding: tema.espaciado.m, gap: tema.espaciado.m },
  titulo: { color: tema.aviso, fontSize: tema.tipografia.subtitulo, fontWeight: '700' },
  texto: { color: tema.texto, fontSize: tema.tipografia.cuerpo },
});
