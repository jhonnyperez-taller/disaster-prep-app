import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BookOpen, BriefcaseMedical, ClipboardList, House } from 'lucide-react-native';

import { temaNormal } from '../components/tema';
import { t } from '../i18n';
import { useSesionStore } from '../storage/sesionStore';
import Botiquin from '../screens/Botiquin';
import CercaDeMi from '../screens/CercaDeMi';
import CheckIn from '../screens/CheckIn';
import GuiaDetalle from '../screens/GuiaDetalle';
import Guias from '../screens/Guias';
import Inicio from '../screens/Inicio';
import MiQr from '../screens/MiQr';
import ModoEmergencia from '../screens/ModoEmergencia';
import Plan from '../screens/Plan';
import type { RootStackParamList, TabsParamList } from './tipos';

const Tab = createBottomTabNavigator<TabsParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const tema = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: temaNormal.fondo,
    card: temaNormal.superficie,
    text: temaNormal.texto,
    border: temaNormal.borde,
    primary: temaNormal.acento,
  },
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false, tabBarActiveTintColor: temaNormal.acento, tabBarInactiveTintColor: temaNormal.textoSuave }}
    >
      <Tab.Screen
        name="Inicio"
        component={Inicio}
        options={{ title: t('tabs.inicio'), tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Guias"
        component={Guias}
        options={{ title: t('tabs.guias'), tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Botiquin"
        component={Botiquin}
        options={{ title: t('tabs.botiquin'), tabBarIcon: ({ color, size }) => <BriefcaseMedical color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Plan"
        component={Plan}
        options={{ title: t('tabs.plan'), tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}

// Con una sesión de emergencia activa, la app abre directo en el modo emergencia.
function estadoInicial() {
  const sesion = useSesionStore.getState().sesion;
  if (!sesion) return undefined;
  return { routes: [{ name: 'Tabs' }, { name: 'ModoEmergencia', params: { simulacro: sesion.simulacro } }] };
}

export function Navegacion() {
  return (
    <NavigationContainer theme={tema} initialState={estadoInicial()}>
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="GuiaDetalle" component={GuiaDetalle} options={{ title: t('guiaDetalle.titulo') }} />
        <Stack.Screen
          name="ModoEmergencia"
          component={ModoEmergencia}
          options={{ title: t('modoEmergencia.titulo') }}
        />
        <Stack.Screen name="CheckIn" component={CheckIn} options={{ title: t('checkIn.titulo') }} />
        <Stack.Screen name="MiQr" component={MiQr} options={{ title: t('checkIn.miQr') }} />
        <Stack.Screen name="CercaDeMi" component={CercaDeMi} options={{ title: t('cercaDeMi.titulo') }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
