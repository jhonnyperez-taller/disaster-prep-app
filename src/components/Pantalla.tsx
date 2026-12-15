import { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Tema, temaNormal } from './tema';

export function Pantalla({ children, tema = temaNormal }: { children: ReactNode; tema?: Tema }) {
  return (
    <ScrollView style={{ backgroundColor: tema.fondo }} contentContainerStyle={styles.contenido}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({ contenido: { padding: 16, gap: 12, flexGrow: 1 } });
