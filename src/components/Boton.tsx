import { Pressable, StyleSheet, Text } from 'react-native';

import { OBJETIVO_TACTIL_MIN, Tema, temaNormal } from './tema';

type Props = {
  titulo: string;
  onPress: () => void;
  accessibilityLabel?: string;
  grande?: boolean;
  tema?: Tema;
};

export function Boton({ titulo, onPress, accessibilityLabel, grande, tema = temaNormal }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titulo}
      onPress={onPress}
      style={[
        styles.base,
        { backgroundColor: tema.acento, borderColor: tema.borde },
        grande && styles.grande,
      ]}
    >
      <Text style={[styles.texto, { color: tema.textoSobreAcento }, grande && styles.textoGrande]}>
        {titulo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: OBJETIVO_TACTIL_MIN,
    minWidth: OBJETIVO_TACTIL_MIN,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grande: { minHeight: 96, borderRadius: 20 },
  texto: { fontSize: 16, fontWeight: '700' },
  textoGrande: { fontSize: 24 },
});
