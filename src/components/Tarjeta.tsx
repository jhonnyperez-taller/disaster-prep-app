import { Check, ChevronRight, OctagonAlert, TriangleAlert } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OBJETIVO_TACTIL_MIN, Tema, temaNormal } from './tema';

export type EstadoTarjeta = 'ok' | 'aviso' | 'peligro';

const ICONO_ESTADO: Record<EstadoTarjeta, LucideIcon> = { ok: Check, aviso: TriangleAlert, peligro: OctagonAlert };

type Props = {
  titulo: string;
  descripcion?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  icono?: LucideIcon;
  estado?: EstadoTarjeta;
  tema?: Tema;
};

export function Tarjeta({ titulo, descripcion, onPress, accessibilityLabel, icono: Icono, estado, tema = temaNormal }: Props) {
  const { tipografia, espaciado, radios } = tema;
  const colorEstado = estado && { ok: tema.acento, aviso: tema.aviso, peligro: tema.peligro }[estado];
  const IconoEstado = estado && ICONO_ESTADO[estado];
  const estilo = [
    styles.base,
    { backgroundColor: tema.superficie, borderColor: tema.borde, borderRadius: radios.m, padding: espaciado.l, gap: espaciado.m },
  ];
  const contenido = (
    <>
      {Icono ? <Icono size={24} color={tema.acento} aria-hidden /> : null}
      <View style={styles.texto}>
        <Text style={{ color: tema.texto, fontSize: tipografia.subtitulo, fontWeight: '600' }}>{titulo}</Text>
        {descripcion ? (
          <Text style={{ color: tema.textoSuave, fontSize: tipografia.pequeno, marginTop: espaciado.xs }}>{descripcion}</Text>
        ) : null}
      </View>
      {IconoEstado ? <IconoEstado size={22} color={colorEstado} aria-hidden /> : null}
      {onPress ? <ChevronRight size={22} color={tema.textoSuave} aria-hidden /> : null}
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
  base: { minHeight: OBJETIVO_TACTIL_MIN, borderWidth: 1, flexDirection: 'row', alignItems: 'center' },
  texto: { flex: 1 },
});
