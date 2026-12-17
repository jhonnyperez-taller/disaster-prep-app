import { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Tema, temaNormal } from './tema';

export function Pantalla({ children, tema = temaNormal }: { children: ReactNode; tema?: Tema }) {
  return (
    <ScrollView
      style={{ backgroundColor: tema.fondo }}
      contentContainerStyle={[styles.contenido, { padding: tema.espaciado.l, gap: tema.espaciado.m }]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({ contenido: { flexGrow: 1 } });
