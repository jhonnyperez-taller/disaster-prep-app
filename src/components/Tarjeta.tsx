import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OBJETIVO_TACTIL_MIN, Tema, temaNormal } from './tema';

type Props = {
  titulo: string;
  descripcion?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  tema?: Tema;
};

export function Tarjeta({ titulo, descripcion, onPress, accessibilityLabel, tema = temaNormal }: Props) {
  const estilo = [styles.base, { backgroundColor: tema.superficie, borderColor: tema.borde }];
  const contenido = (
    <>
      <Text style={[styles.titulo, { color: tema.texto }]}>{titulo}</Text>
      {descripcion ? <Text style={[styles.descripcion, { color: tema.textoSuave }]}>{descripcion}</Text> : null}
    </>
  );
  if (!onPress) return <View style={estilo}>{contenido}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titulo}
      onPress={onPress}
      style={estilo}
    >
      {contenido}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: OBJETIVO_TACTIL_MIN,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    justifyContent: 'center',
  },
  titulo: { fontSize: 18, fontWeight: '600' },
  descripcion: { fontSize: 14, marginTop: 4 },
});
