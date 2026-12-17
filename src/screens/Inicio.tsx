import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BriefcaseMedical, ClipboardList, Play, Radar, Siren, UsersRound } from 'lucide-react-native';

import { Aviso } from '../components/Aviso';
import { AvisoEjemplo } from '../components/AvisoEjemplo';
import { Boton } from '../components/Boton';
import { BotonMiQr } from '../components/BotonMiQr';
import { Encabezado } from '../components/Encabezado';
import { Pantalla } from '../components/Pantalla';
import { Tarjeta } from '../components/Tarjeta';
import { t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';
import { resumenPreparacion } from '../services/resumenPreparacion';
import { useCheckinStore } from '../storage/checkinStore';
import { useKitStore } from '../storage/kitStore';
import { usePlanStore } from '../storage/planStore';
import { useSesionStore } from '../storage/sesionStore';

export default function Inicio() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const plan = usePlanStore((s) => s.plan);
  const items = useKitStore((s) => s.items);
  const llegadas = useCheckinStore((s) => s.llegadas);
  const sesion = useSesionStore((s) => s.sesion);
  const resumen = resumenPreparacion(plan, items, llegadas, new Date());
  return (
    <Pantalla>
      <Encabezado titulo={t('inicio.titulo')} subtitulo={t('inicio.subtitulo')} />
      {sesion ? (
        <Tarjeta
          icono={Siren}
          titulo={t(sesion.simulacro ? 'inicio.sesionSimulacro' : 'inicio.sesionReal')}
          descripcion={t('inicio.volverSesion')}
          accessibilityLabel={`${t(sesion.simulacro ? 'inicio.sesionSimulacro' : 'inicio.sesionReal')}. ${t('inicio.volverSesion')}`}
          onPress={() => navigation.navigate('ModoEmergencia', { simulacro: sesion.simulacro })}
        />
      ) : null}
      <Boton
        grande
        variante="peligro"
        icono={Siren}
        titulo={t('inicio.modoEmergencia')}
        accessibilityLabel={t('inicio.modoEmergenciaAyuda')}
        onPress={() => navigation.navigate('ModoEmergencia', {})}
      />
      <Boton
        variante="secundario"
        icono={Play}
        titulo={t('inicio.simular')}
        accessibilityLabel={t('inicio.simularAyuda')}
        onPress={() => navigation.navigate('ModoEmergencia', { simulacro: true })}
      />
      <AvisoEjemplo />
      <Encabezado titulo={t('inicio.preparacion')} />
      <Tarjeta
        icono={ClipboardList}
        titulo={t('inicio.plan')}
        descripcion={resumen.plan.texto}
        estado={resumen.plan.estado}
        accessibilityLabel={resumen.plan.accesibilidad}
        onPress={() => navigation.navigate('Plan')}
      />
      <Tarjeta
        icono={BriefcaseMedical}
        titulo={t('inicio.botiquin')}
        descripcion={resumen.botiquin.texto}
        estado={resumen.botiquin.estado}
        accessibilityLabel={resumen.botiquin.accesibilidad}
        onPress={() => navigation.navigate('Botiquin')}
      />
      <Tarjeta
        icono={UsersRound}
        titulo={t('inicio.checkIn')}
        descripcion={resumen.checkin.texto}
        estado={resumen.checkin.estado}
        accessibilityLabel={resumen.checkin.accesibilidad}
        onPress={() => navigation.navigate('CheckIn')}
      />
      {plan ? null : (
        <>
          <Boton titulo={t('plan.crear')} onPress={() => navigation.navigate('Plan', { accion: 'crear' })} />
          <Boton variante="secundario" titulo={t('plan.unirse')} onPress={() => navigation.navigate('Plan', { accion: 'unirse' })} />
        </>
      )}
      <Tarjeta
        icono={Radar}
        titulo={t('inicio.cercaDeMi')}
        descripcion={t('inicio.cercaDeMiDescripcion')}
        onPress={() => navigation.navigate('CercaDeMi')}
      />
      <BotonMiQr />
      <Aviso />
    </Pantalla>
  );
}
