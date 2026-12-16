import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Navegacion } from './src/navigation/Navegacion';
import { cargarDatosDemo } from './src/storage/cargarDemo';

export default function App() {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    cargarDatosDemo().finally(() => setListo(true));
  }, []);
  if (!listo) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Navegacion />
    </SafeAreaProvider>
  );
}
