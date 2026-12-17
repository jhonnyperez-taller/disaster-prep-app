import { StyleSheet, Text, View } from 'react-native';

import { t } from '../i18n';
import { Tema, temaNormal } from './tema';

// Aviso fijo: las guías son orientativas. Reutilizable en cualquier pantalla.
export function Aviso({ tema = temaNormal }: { tema?: Tema }) {
  const texto = t('aviso.orientativo');
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={texto}
      style={[styles.contenedor, { borderColor: tema.aviso, borderRadius: tema.radios.s, padding: tema.espaciado.m }]}
    >
      <Text style={{ color: tema.texto, fontSize: tema.tipografia.pequeno }}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ contenedor: { borderWidth: 1 } });
