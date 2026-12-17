import type { NavigatorScreenParams } from '@react-navigation/native';

// Contrato de rutas: otros módulos navegan con estos nombres.
export type TabsParamList = {
  Inicio: undefined;
  Guias: undefined;
  Botiquin: undefined;
  Plan: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabsParamList>;
  // Pestañas: desde pantallas de la pila se navega con navigate('Tabs', { screen: '<pestaña>' }).
  Inicio: undefined;
  Guias: undefined;
  Botiquin: undefined;
  Plan: undefined;
  GuiaDetalle: { tipo: string };
  ModoEmergencia: { simulacro?: boolean };
  CheckIn: undefined;
  MiQr: { personaId: string };
  CercaDeMi: undefined;
};
