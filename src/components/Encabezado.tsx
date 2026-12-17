import { StyleSheet, Text, View } from 'react-native';

import { Tema, temaNormal } from './tema';

type Props = { titulo: string; subtitulo?: string; tema?: Tema };

export function Encabezado({ titulo, subtitulo, tema = temaNormal }: Props) {
  const { tipografia, espaciado } = tema;
  return (
    <View style={{ marginBottom: espaciado.l }}>
      <Text accessibilityRole="header" style={[styles.titulo, { color: tema.texto, fontSize: tipografia.titulo }]}>
        {titulo}
      </Text>
      {subtitulo ? (
        <Text style={{ color: tema.textoSuave, fontSize: tipografia.cuerpo, marginTop: espaciado.xs }}>{subtitulo}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ titulo: { fontWeight: '700' } });
