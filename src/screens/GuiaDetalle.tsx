import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Aviso } from '../components/Aviso';
import { Boton } from '../components/Boton';
import { Encabezado } from '../components/Encabezado';
import { Pantalla } from '../components/Pantalla';
import { OBJETIVO_TACTIL_MIN, temaNormal as tema } from '../components/tema';
import { claveEstado, obtenerGuia } from '../data/guias';
import { t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';
import { useGuiasStore } from '../storage/guiasStore';

const SECCIONES = [
  ['antes', 'guiaDetalle.antes'],
  ['durante', 'guiaDetalle.durante'],
  ['despues', 'guiaDetalle.despues'],
] as const;

export default function GuiaDetalle() {
  const { tipo } = useRoute<RouteProp<RootStackParamList, 'GuiaDetalle'>>().params;
  const marcados = useGuiasStore((s) => s.progreso[tipo]) ?? {};
  const alternarPaso = useGuiasStore((s) => s.alternarPaso);
  const reiniciar = useGuiasStore((s) => s.reiniciar);
  const guia = obtenerGuia(tipo);

  if (!guia) {
    return (
      <Pantalla>
        <Encabezado titulo={t('guiaDetalle.noEncontrada')} />
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Encabezado titulo={`${guia.icono ? `${guia.icono} ` : ''}${guia.titulo}`} />
      <Text style={[styles.insignia, { color: tema.textoSobreAcento, backgroundColor: guia.estado === 'validado' ? tema.acento : tema.aviso }]}>
        {t(claveEstado(guia.estado))}
      </Text>
      <Aviso />
      {SECCIONES.map(([seccion, clave]) => (
        <View key={seccion} style={styles.seccion}>
          <Text accessibilityRole="header" style={[styles.subtitulo, { color: tema.texto }]}>
            {t(clave)}
          </Text>
          {guia.secciones[seccion].map((paso) => {
            const activo = !!marcados[paso.id];
            return (
              <Pressable
                key={paso.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: activo }}
                accessibilityLabel={`${paso.texto}, ${t(activo ? 'guiaDetalle.marcado' : 'guiaDetalle.sinMarcar')}`}
                onPress={() => alternarPaso(tipo, paso.id)}
                style={styles.paso}
              >
                <View style={[styles.casilla, { borderColor: tema.acento }, activo && { backgroundColor: tema.acento }]}>
                  {activo ? <Text style={{ color: tema.textoSobreAcento, fontWeight: '700' }}>✓</Text> : null}
                </View>
                <Text style={[styles.texto, { color: tema.texto }]}>{paso.texto}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      <Boton titulo={t('guiaDetalle.reiniciar')} onPress={() => reiniciar(tipo)} />
      <Text style={{ color: tema.textoSuave }}>{`${t('guiaDetalle.fuente')}: ${guia.fuente}`}</Text>
      <Text style={{ color: tema.textoSuave }}>{`${t('guiaDetalle.version')}: ${guia.version}`}</Text>
      <Text style={{ color: tema.textoSuave }}>{`${t('guiaDetalle.revision')}: ${guia.fecha_revision}`}</Text>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  insignia: { alignSelf: 'flex-start', paddingHorizontal: tema.espaciado.m, paddingVertical: tema.espaciado.s, borderRadius: tema.radios.s, fontWeight: '700' },
  seccion: { gap: tema.espaciado.xs },
  subtitulo: { fontSize: tema.tipografia.seccion, fontWeight: '700', marginTop: tema.espaciado.s },
  paso: { minHeight: OBJETIVO_TACTIL_MIN, flexDirection: 'row', alignItems: 'center', gap: tema.espaciado.m },
  casilla: { width: 28, height: 28, borderWidth: 2, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  texto: { flex: 1, fontSize: tema.tipografia.cuerpo },
});
