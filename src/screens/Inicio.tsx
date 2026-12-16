import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Aviso } from '../components/Aviso';
import { Boton } from '../components/Boton';
import { Encabezado } from '../components/Encabezado';
import { Pantalla } from '../components/Pantalla';
import { Tarjeta } from '../components/Tarjeta';
import { t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';

export default function Inicio() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <Pantalla>
      <Encabezado titulo={t('inicio.titulo')} subtitulo={t('inicio.subtitulo')} />
      <Aviso />
      <Boton
        grande
        titulo={t('inicio.modoEmergencia')}
        accessibilityLabel={t('inicio.modoEmergenciaAyuda')}
        onPress={() => navigation.navigate('ModoEmergencia', {})}
      />
      <Boton
        titulo={t('inicio.simular')}
        accessibilityLabel={t('inicio.simularAyuda')}
        onPress={() => navigation.navigate('ModoEmergencia', { simulacro: true })}
      />
      <Encabezado titulo={t('inicio.accesosRapidos')} />
      <Tarjeta titulo={t('inicio.guias')} onPress={() => navigation.navigate('Guias')} />
      <Tarjeta titulo={t('inicio.botiquin')} onPress={() => navigation.navigate('Botiquin')} />
      <Tarjeta titulo={t('inicio.puntoEncuentro')} onPress={() => navigation.navigate('Plan')} />
      <Tarjeta titulo={t('inicio.checkIn')} onPress={() => navigation.navigate('CheckIn')} />
    </Pantalla>
  );
}
