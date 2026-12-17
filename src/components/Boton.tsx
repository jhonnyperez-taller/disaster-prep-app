import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { OBJETIVO_TACTIL_MIN, Tema, temaNormal } from './tema';

export type VarianteBoton = 'principal' | 'secundario' | 'peligro' | 'fantasma';

type Props = {
  titulo: string;
  onPress: () => void;
  accessibilityLabel?: string;
  grande?: boolean;
  variante?: VarianteBoton;
  icono?: LucideIcon;
  tema?: Tema;
};

export function colores(variante: VarianteBoton, tema: Tema) {
  switch (variante) {
    case 'secundario':
      return { fondo: tema.superficie, texto: tema.texto, borde: tema.borde };
    case 'peligro':
      return { fondo: tema.peligro, texto: tema.textoSobrePeligro, borde: tema.peligro };
    case 'fantasma':
      return { fondo: 'transparent', texto: tema.acento, borde: 'transparent' };
    default:
      return { fondo: tema.acento, texto: tema.textoSobreAcento, borde: tema.borde };
  }
}

export function Boton({
  titulo,
  onPress,
  accessibilityLabel,
  grande,
  variante = 'principal',
  icono: Icono,
  tema = temaNormal,
}: Props) {
  const c = colores(variante, tema);
  const { tipografia, espaciado, radios } = tema;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titulo}
      onPress={onPress}
      style={[
        styles.base,
        { backgroundColor: c.fondo, borderColor: c.borde, borderRadius: radios.s, paddingHorizontal: espaciado.l, gap: espaciado.s },
        grande && { minHeight: 96, borderRadius: radios.l },
      ]}
    >
      {Icono ? <Icono size={grande ? 32 : 20} color={c.texto} aria-hidden /> : null}
      <Text
        numberOfLines={2}
        style={[styles.texto, { color: c.texto, fontWeight: '700', fontSize: grande ? tipografia.grande : tipografia.cuerpo }]}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  texto: { flexShrink: 1, textAlign: 'center' },
  base: {
    paddingVertical: 8,
    minHeight: OBJETIVO_TACTIL_MIN,
    minWidth: OBJETIVO_TACTIL_MIN,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
