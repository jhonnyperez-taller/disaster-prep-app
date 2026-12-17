import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Activity, CloudLightning, Flame, LogOut, MapPin, MessageSquare, Phone, Waves, X, ZapOff } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Alert, Linking, Modal, StyleSheet, Text, View } from 'react-native';

import { Boton } from '../components/Boton';
import { Pantalla } from '../components/Pantalla';
import { temaAltoContraste as tema } from '../components/tema';
import { obtenerGuia, TIPOS_GUIA, TipoGuia } from '../data/guias';
import { t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';
import { enlaceSms, mensajesAviso } from '../services/sms';
import { usePlanStore } from '../storage/planStore';
import { formatearTiempo, segundosTranscurridos, Sesion, useSesionStore } from '../storage/sesionStore';

const ICONO_TIPO: Record<TipoGuia, LucideIcon> = {
  sismo: Activity,
  incendio: Flame,
  inundacion: Waves,
  tormenta: CloudLightning,
  corte_energia: ZapOff,
};

const llamar = (telefono: string) => Linking.openURL(`tel:${telefono.replace(/\s/g, '')}`);

function Selector({ simulacro }: { simulacro: boolean }) {
  const iniciar = useSesionStore((s) => s.iniciar);
  return (
    <Pantalla tema={tema}>
      <Text style={styles.titulo}>{t('modoEmergencia.elegirEvento')}</Text>
      {simulacro ? <Text style={styles.marca}>{t('modoEmergencia.simulacro')}</Text> : null}
      {TIPOS_GUIA.map((tipo) => (
        <Boton
          key={tipo}
          grande
          tema={tema}
          icono={ICONO_TIPO[tipo]}
          titulo={obtenerGuia(tipo)?.titulo ?? tipo}
          onPress={() => iniciar(tipo, simulacro)}
        />
      ))}
      {simulacro ? null : <SimularLink />}
    </Pantalla>
  );
}

// «Simular emergencia» desde el selector: vuelve a abrir el selector como simulacro.
function SimularLink() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <Boton
      tema={tema}
      variante="secundario"
      titulo={t('inicio.simular')}
      accessibilityLabel={t('inicio.simularAyuda')}
      onPress={() => navigation.setParams({ simulacro: true })}
    />
  );
}

function Activa({ sesion }: { sesion: Sesion }) {
  useKeepAwake();
  const navigation = useNavigation();
  const terminar = useSesionStore((s) => s.terminar);
  const plan = usePlanStore((s) => s.plan);
  const [ahora, setAhora] = useState(() => Date.now());
  const [eligiendo, setEligiendo] = useState(false);
  const [avisando, setAvisando] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const guia = obtenerGuia(sesion.tipo);
  const contactos = plan?.contactos ?? [];
  const tiempo = formatearTiempo(segundosTranscurridos(sesion.activadaEn, ahora));

  const salir = () =>
    Alert.alert(t('modoEmergencia.salirTitulo'), t('modoEmergencia.salirAviso'), [
      { text: t('modoEmergencia.cancelar'), style: 'cancel' },
      {
        text: t('modoEmergencia.salir'),
        style: 'destructive',
        onPress: () => {
          terminar();
          if (navigation.canGoBack()) navigation.goBack();
        },
      },
    ]);

  return (
    <Pantalla tema={tema}>
      {sesion.simulacro ? <Text style={styles.marca}>{t('modoEmergencia.simulacro')}</Text> : null}
      <View style={styles.cabecera}>
        <Text style={[styles.titulo, styles.tituloActiva]}>{guia?.titulo ?? t('modoEmergencia.sinGuia')}</Text>
        <Text
          accessibilityRole="timer"
          accessibilityLabel={`${t('modoEmergencia.tiempo')}: ${tiempo}`}
          style={styles.contador}
        >
          {tiempo}
        </Text>
      </View>
      {plan?.numeroEmergencias?.trim() ? (
        <Boton
          grande
          tema={tema}
          variante="peligro"
          icono={Phone}
          titulo={`${t('modoEmergencia.emergencias')} ${plan.numeroEmergencias}`}
          accessibilityLabel={`${t('modoEmergencia.emergenciasAyuda')} ${plan.numeroEmergencias}`}
          onPress={() => llamar(plan.numeroEmergencias)}
        />
      ) : (
        <Text style={styles.paso}>{t('modoEmergencia.sinNumero')}</Text>
      )}
      {contactos.length > 0 ? (
        <>
          <Boton grande tema={tema} icono={Phone} titulo={t('modoEmergencia.llamarContacto')} onPress={() => setEligiendo(true)} />
          <Boton grande tema={tema} icono={MessageSquare} titulo={t('modoEmergencia.avisarContactos')} onPress={() => setAvisando(true)} />
        </>
      ) : (
        <Text style={styles.paso}>{t('modoEmergencia.sinContactos')}</Text>
      )}
      <View style={styles.encuentro}>
        <MapPin size={28} color={tema.aviso} aria-hidden />
        <Text style={styles.encuentroTexto}>
          {plan?.puntoEncuentro?.trim()
            ? `${t('modoEmergencia.puntoEncuentro')}: ${plan.puntoEncuentro}`
            : t('modoEmergencia.sinPuntoEncuentro')}
        </Text>
      </View>
      {guia?.pasos_clave.map((paso, i) => (
        <Text key={i} style={styles.paso}>{`${i + 1}. ${paso}`}</Text>
      ))}
      <Boton tema={tema} variante="fantasma" icono={LogOut} titulo={t('modoEmergencia.salir')} onPress={salir} />

      <Modal visible={eligiendo} animationType="slide" onRequestClose={() => setEligiendo(false)}>
        <Pantalla tema={tema} modal>
          <Text style={styles.titulo}>{t('modoEmergencia.elegirContacto')}</Text>
          {contactos.map((c) => (
            <Boton
              key={c.id}
              grande
              tema={tema}
              icono={Phone}
              titulo={`${t('modoEmergencia.llamar')} ${c.nombre}`}
              onPress={() => {
                setEligiendo(false);
                llamar(c.telefono);
              }}
            />
          ))}
          <Boton grande tema={tema} variante="secundario" icono={X} titulo={t('modoEmergencia.cancelar')} onPress={() => setEligiendo(false)} />
        </Pantalla>
      </Modal>

      <Modal visible={avisando} animationType="slide" onRequestClose={() => setAvisando(false)}>
        <Pantalla tema={tema} modal>
          <Text style={styles.titulo}>{t('modoEmergencia.elegirMensaje')}</Text>
          {mensajesAviso(plan?.puntoEncuentro).map(({ titulo, mensaje }) => (
            <Boton
              key={titulo}
              grande
              tema={tema}
              icono={MessageSquare}
              titulo={titulo}
              onPress={() => {
                setAvisando(false);
                Linking.openURL(enlaceSms(contactos.map((c) => c.telefono), mensaje, sesion.simulacro));
              }}
            />
          ))}
          <Boton grande tema={tema} variante="secundario" icono={X} titulo={t('modoEmergencia.cancelar')} onPress={() => setAvisando(false)} />
        </Pantalla>
      </Modal>
    </Pantalla>
  );
}

export default function ModoEmergencia() {
  const { params } = useRoute<NativeStackScreenProps<RootStackParamList, 'ModoEmergencia'>['route']>();
  const sesion = useSesionStore((s) => s.sesion);
  return sesion ? <Activa sesion={sesion} /> : <Selector simulacro={!!params?.simulacro} />;
}

const styles = StyleSheet.create({
  titulo: { color: tema.texto, fontSize: 32, fontWeight: '800' },
  marca: { color: tema.aviso, fontSize: 28, fontWeight: '800', borderWidth: 2, borderColor: tema.aviso, padding: 8, textAlign: 'center' },
  tituloActiva: { flex: 1, fontSize: 28 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tema.espaciado.m },
  contador: { color: tema.acento, fontSize: 36, fontWeight: '800' },
  encuentro: { flexDirection: 'row', alignItems: 'center', gap: tema.espaciado.m, borderWidth: 2, borderColor: tema.aviso, borderRadius: tema.radios.m, padding: tema.espaciado.m },
  encuentroTexto: { flex: 1, color: tema.texto, fontSize: 24, fontWeight: '700' },
  paso: { color: tema.texto, fontSize: 24 },
});
