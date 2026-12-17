import type { NavigatorScreenParams } from '@react-navigation/native';

// Contrato de rutas: otros módulos navegan con estos nombres.
export type TabsParamList = {
  Inicio: undefined;
  Guias: undefined;
  Botiquin: undefined;
  Plan: { accion?: 'crear' | 'unirse' } | undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabsParamList>;
  // Pestañas: desde la pila se navega con navigate('Tabs', { screen: '<pestaña>' }); navigate('Plan') solo funciona entre pestañas hermanas.
  Inicio: undefined;
  Guias: undefined;
  Botiquin: undefined;
  Plan: { accion?: 'crear' | 'unirse' } | undefined;
  GuiaDetalle: { tipo: string };
  ModoEmergencia: { simulacro?: boolean };
  CheckIn: undefined;
  MiQr: { personaId: string };
  CercaDeMi: undefined;
};
