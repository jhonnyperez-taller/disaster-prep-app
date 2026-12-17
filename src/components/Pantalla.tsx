import { ReactNode, useContext } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { HeaderShownContext } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tema, temaNormal } from './tema';

// Márgenes del sistema que la pantalla debe reservar: arriba solo si no hay barra de
// título, abajo solo si no hay barra de pestañas. Un modal cubre ambas barras.
export function margenesSistema(
  insets: { top: number; bottom: number },
  conTitulo: boolean,
  conPestanas: boolean,
  modal: boolean,
) {
  return {
    arriba: conTitulo && !modal ? 0 : insets.top,
    abajo: conPestanas && !modal ? 0 : insets.bottom,
  };
}

export function Pantalla({ children, tema = temaNormal, modal = false }: { children: ReactNode; tema?: Tema; modal?: boolean }) {
  const insets = useSafeAreaInsets();
  const conTitulo = useContext(HeaderShownContext);
  const conPestanas = useContext(BottomTabBarHeightContext) !== undefined;
  const { arriba, abajo } = margenesSistema(insets, conTitulo, conPestanas, modal);
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.flex, { backgroundColor: tema.fondo }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: tema.fondo }}
        contentContainerStyle={[
          styles.contenido,
          { padding: tema.espaciado.l, paddingTop: tema.espaciado.l + arriba, paddingBottom: tema.espaciado.l + abajo, gap: tema.espaciado.m },
        ]}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 }, contenido: { flexGrow: 1 } });
