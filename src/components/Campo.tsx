import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { OBJETIVO_TACTIL_MIN, Tema, temaNormal } from './tema';

type Props = {
  etiqueta: string;
  valor: string;
  onCambio: (v: string) => void;
  error?: string;
  multilinea?: boolean;
  teclado?: TextInputProps['keyboardType'];
  tema?: Tema;
};

export function Campo({ etiqueta, valor, onCambio, error, multilinea, teclado, tema = temaNormal }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text style={[styles.etiqueta, { color: tema.textoSuave }]}>{etiqueta}</Text>
      <TextInput
        accessibilityLabel={etiqueta}
        value={valor}
        onChangeText={onCambio}
        multiline={multilinea}
        keyboardType={teclado}
        placeholderTextColor={tema.textoSuave}
        style={[
          styles.input,
          multilinea && styles.multilinea,
          { color: tema.texto, backgroundColor: tema.superficie, borderColor: error ? tema.aviso : tema.borde },
        ]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: tema.aviso }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 4 },
  etiqueta: { fontSize: 14 },
  input: {
    minHeight: OBJETIVO_TACTIL_MIN,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  multilinea: { minHeight: 96, textAlignVertical: 'top', paddingTop: 12 },
  error: { fontSize: 14 },
});
