import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from 'react-native';

import { Aviso } from '../components/Aviso';
import { Encabezado } from '../components/Encabezado';
import { Pantalla } from '../components/Pantalla';
import { Tarjeta } from '../components/Tarjeta';
import { temaNormal } from '../components/tema';
import { claveEstado, guiasOmitidas, obtenerGuias } from '../data/guias';
import { t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';

export default function Guias() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <Pantalla>
      <Encabezado titulo={t('guias.titulo')} />
      <Aviso />
      {obtenerGuias().map((g) => (
        <Tarjeta
          key={g.tipo}
          titulo={`${g.icono ? `${g.icono} ` : ''}${g.titulo}`}
          descripcion={t(claveEstado(g.estado))}
          accessibilityLabel={`${g.titulo}. ${t(claveEstado(g.estado))}`}
          onPress={() => navigation.navigate('GuiaDetalle', { tipo: g.tipo })}
        />
      ))}
      {guiasOmitidas().map((nombre) => (
        <Text key={nombre} accessibilityRole="alert" style={{ color: temaNormal.aviso, fontSize: temaNormal.tipografia.pequeno }}>
          {`${t('guias.omitida')}: ${nombre}`}
        </Text>
      ))}
    </Pantalla>
  );
}
