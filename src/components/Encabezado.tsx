import { StyleSheet, Text, View } from 'react-native';

import { Tema, temaNormal } from './tema';

type Props = { titulo: string; subtitulo?: string; tema?: Tema };

export function Encabezado({ titulo, subtitulo, tema = temaNormal }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text accessibilityRole="header" style={[styles.titulo, { color: tema.texto }]}>
        {titulo}
      </Text>
      {subtitulo ? <Text style={[styles.subtitulo, { color: tema.textoSuave }]}>{subtitulo}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 16 },
  titulo: { fontSize: 28, fontWeight: '700' },
  subtitulo: { fontSize: 16, marginTop: 4 },
});
