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
  const { tipografia, espaciado, radios } = tema;
  return (
    <View style={{ gap: espaciado.xs }}>
      <Text style={{ color: tema.textoSuave, fontSize: tipografia.pequeno }}>{etiqueta}</Text>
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
          {
            color: tema.texto,
            backgroundColor: tema.superficie,
            borderColor: error ? tema.aviso : tema.borde,
            borderRadius: radios.s,
            fontSize: tipografia.cuerpo,
          },
        ]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={{ color: tema.aviso, fontSize: tipografia.pequeno }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: OBJETIVO_TACTIL_MIN, borderWidth: 1, paddingHorizontal: 12 },
  multilinea: { minHeight: 96, textAlignVertical: 'top', paddingTop: 12 },
});
