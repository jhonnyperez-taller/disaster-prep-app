import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useRef, useState } from 'react';
import { Alert, BackHandler, Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { AvisoEjemplo } from '../components/AvisoEjemplo';
import { Boton } from '../components/Boton';
import { Campo } from '../components/Campo';
import { Encabezado } from '../components/Encabezado';
import { EscanerQr } from '../components/EscanerQr';
import { Pantalla } from '../components/Pantalla';
import { OBJETIVO_TACTIL_MIN, temaNormal } from '../components/tema';
import { Tarjeta } from '../components/Tarjeta';
import { ROLES_PREDEFINIDOS } from '../data/roles';
import { t } from '../i18n';
import type { RootStackParamList, TabsParamList } from '../navigation/tipos';
import { NUMERO_EMERGENCIAS_DEFECTO } from '../services/emergencia';
import { nuevoCodigoGrupo } from '../storage/grupo';
import { nuevoId } from '../storage/id';
import { usePlanStore } from '../storage/planStore';
import { analizarQrPlan, contenidoQrPlan, importarPlan, MAX_QR } from '../storage/qrPlan';
import { useYoStore } from '../storage/yoStore';

type Vista =
  | { tipo: 'ver' }
  | { tipo: 'plan' }
  | { tipo: 'contacto'; id?: string }
  | { tipo: 'persona'; id?: string }
  | { tipo: 'compartir' }
  | { tipo: 'unirse' };

const tema = temaNormal;

function Pie({ onGuardar, onCancelar }: { onGuardar: () => void; onCancelar: () => void }) {
  return (
    <View style={styles.fila}>
      <Boton titulo={t('plan.guardar')} onPress={onGuardar} />
      <Boton titulo={t('plan.cancelar')} onPress={onCancelar} variante="secundario" />
    </View>
  );
}

function FormPlan({ onTerminar }: { onTerminar: () => void }) {
  const plan = usePlanStore((s) => s.plan);
  const [nombreLugar, setNombreLugar] = useState(plan?.nombreLugar ?? '');
  const [puntoEncuentro, setPuntoEncuentro] = useState(plan?.puntoEncuentro ?? '');
  const [rutaEvacuacion, setRuta] = useState(plan?.rutaEvacuacion ?? '');
  const [numeroEmergencias, setNumero] = useState(plan?.numeroEmergencias ?? NUMERO_EMERGENCIAS_DEFECTO);
  const [intento, setIntento] = useState(false);

  const errorLugar = !nombreLugar.trim() ? t('plan.errorNombreLugar') : undefined;
  const errorPunto = !puntoEncuentro.trim() ? t('plan.errorPuntoEncuentro') : undefined;

  const guardar = () => {
    if (errorLugar || errorPunto) return setIntento(true);
    const datos = {
      nombreLugar: nombreLugar.trim(),
      puntoEncuentro: puntoEncuentro.trim(),
      rutaEvacuacion: rutaEvacuacion.trim(),
      numeroEmergencias: numeroEmergencias.trim(),
    };
    if (plan) usePlanStore.getState().actualizarPlan(datos);
    else usePlanStore.getState().guardarPlan({ ...datos, id: nuevoId(), codigoGrupo: nuevoCodigoGrupo(), contactos: [], personas: [] });
    onTerminar();
  };

  return (
    <>
      <Campo etiqueta={t('plan.nombreLugar')} valor={nombreLugar} onCambio={setNombreLugar} error={intento ? errorLugar : undefined} />
      <Campo etiqueta={t('plan.descripcionPunto')} valor={puntoEncuentro} onCambio={setPuntoEncuentro} multilinea error={intento ? errorPunto : undefined} />
      <Campo etiqueta={t('plan.rutaTexto')} valor={rutaEvacuacion} onCambio={setRuta} multilinea />
      <Campo etiqueta={t('plan.numeroEmergencias')} valor={numeroEmergencias} onCambio={setNumero} teclado="phone-pad" />
      <Pie onGuardar={guardar} onCancelar={onTerminar} />
    </>
  );
}

function FormContacto({ id, onTerminar }: { id?: string; onTerminar: () => void }) {
  const actual = usePlanStore((s) => s.plan?.contactos.find((c) => c.id === id));
  const [nombre, setNombre] = useState(actual?.nombre ?? '');
  const [telefono, setTelefono] = useState(actual?.telefono ?? '');
  const [relacion, setRelacion] = useState(actual?.relacion ?? '');
  const [intento, setIntento] = useState(false);

  const guardar = () => {
    if (!nombre.trim() || !telefono.trim()) return setIntento(true);
    const datos = { nombre: nombre.trim(), telefono: telefono.trim(), relacion: relacion.trim() || undefined };
    const store = usePlanStore.getState();
    if (id) store.actualizarContacto(id, datos);
    else store.agregarContacto(datos);
    onTerminar();
  };

  return (
    <>
      <Campo etiqueta={t('plan.nombre')} valor={nombre} onCambio={setNombre} error={intento && !nombre.trim() ? t('plan.errorNombre') : undefined} />
      <Campo etiqueta={t('plan.telefono')} valor={telefono} onCambio={setTelefono} teclado="phone-pad" error={intento && !telefono.trim() ? t('plan.errorTelefono') : undefined} />
      <Campo etiqueta={t('plan.relacion')} valor={relacion} onCambio={setRelacion} />
      <Pie onGuardar={guardar} onCancelar={onTerminar} />
    </>
  );
}

function Chip({ texto, activo, onPress }: { texto: string; activo: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={{ selected: activo }}
      onPress={onPress}
      style={[styles.chip, { borderColor: tema.borde, backgroundColor: activo ? tema.acento : tema.superficie }]}
    >
      <Text style={{ color: activo ? tema.textoSobreAcento : tema.texto, fontSize: tema.tipografia.cuerpo }}>{texto}</Text>
    </Pressable>
  );
}

function FormPersona({ id, onTerminar }: { id?: string; onTerminar: () => void }) {
  const actual = usePlanStore((s) => s.plan?.personas.find((p) => p.id === id));
  const [nombre, setNombre] = useState(actual?.nombre ?? '');
  const [rol, setRol] = useState(actual?.rol ?? '');
  const [otro, setOtro] = useState(!!actual && !ROLES_PREDEFINIDOS.includes(actual.rol));
  const [intento, setIntento] = useState(false);

  const guardar = () => {
    if (!nombre.trim() || !rol.trim()) return setIntento(true);
    const datos = { nombre: nombre.trim(), rol: rol.trim() };
    const store = usePlanStore.getState();
    if (id) store.actualizarPersona(id, datos);
    else store.agregarPersona(datos);
    onTerminar();
  };

  return (
    <>
      <Campo etiqueta={t('plan.nombre')} valor={nombre} onCambio={setNombre} error={intento && !nombre.trim() ? t('plan.errorNombre') : undefined} />
      <Text style={{ color: tema.textoSuave, fontSize: tema.tipografia.pequeno }}>{t('plan.rol')}</Text>
      <View style={styles.chips}>
        {ROLES_PREDEFINIDOS.map((r) => (
          <Chip key={r} texto={r} activo={!otro && rol === r} onPress={() => { setOtro(false); setRol(r); }} />
        ))}
        <Chip texto={t('plan.otroRol')} activo={otro} onPress={() => { setOtro(true); setRol(ROLES_PREDEFINIDOS.includes(rol) ? '' : rol); }} />
      </View>
      {otro ? <Campo etiqueta={t('plan.rolTexto')} valor={rol} onCambio={setRol} /> : null}
      {intento && !rol.trim() ? <Text accessibilityRole="alert" style={{ color: tema.aviso }}>{t('plan.errorRol')}</Text> : null}
      <Pie onGuardar={guardar} onCancelar={onTerminar} />
    </>
  );
}

function CompartirPlan({ onTerminar }: { onTerminar: () => void }) {
  const plan = usePlanStore((s) => s.plan);
  const { width } = useWindowDimensions();
  if (!plan) return null;
  const contenido = contenidoQrPlan(plan);
  return (
    <>
      {contenido.length > MAX_QR ? (
        <Text accessibilityRole="alert" style={{ color: tema.aviso, fontSize: tema.tipografia.cuerpo }}>{t('plan.qrDemasiadoGrande')}</Text>
      ) : (
        <>
          <Text style={{ color: tema.texto, fontSize: tema.tipografia.cuerpo }}>{t('plan.compartirAyuda')}</Text>
          <View accessible accessibilityLabel={t('plan.qrPlan')} style={styles.marco}>
            <QRCode value={contenido} size={width - 64} ecl="L" backgroundColor="#FFFFFF" color="#000000" />
          </View>
        </>
      )}
      <Boton titulo={t('comun.volver')} onPress={onTerminar} />
    </>
  );
}

function UnirsePlan({ onTerminar }: { onTerminar: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const leido = useRef(false); // la cámara puede avisar varias veces del mismo QR

  const alLeer = (contenido: string) => {
    if (leido.current) return;
    leido.current = true;
    const r = analizarQrPlan(contenido);
    if (!r.ok) {
      return setError({ formato: t('plan.errorQrFormato'), version: t('plan.errorQrVersion'), incompleto: t('plan.errorQrIncompleto') }[r.motivo]);
    }
    onTerminar();
    if (!usePlanStore.getState().plan) return importarPlan(r.plan);
    Alert.alert(t('plan.reemplazarTitulo'), t('plan.reemplazarAviso'), [
      { text: t('plan.cancelar'), style: 'cancel' },
      { text: t('plan.reemplazar'), style: 'destructive', onPress: () => importarPlan(r.plan) },
    ]);
  };

  if (!error) return <EscanerQr onLeido={alLeer} onCerrar={onTerminar} />;
  return (
    <>
      <Text accessibilityRole="alert" style={{ color: tema.aviso, fontSize: tema.tipografia.cuerpo, fontWeight: '600' }}>{error}</Text>
      <Boton titulo={t('comun.volver')} onPress={onTerminar} />
    </>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return <Tarjeta titulo={titulo} descripcion={valor} />;
}

function Acciones({ nombre, onEditar, onBorrar }: { nombre: string; onEditar: () => void; onBorrar: () => void }) {
  return (
    <View style={styles.fila}>
      <Boton titulo={t('plan.editarItem')} accessibilityLabel={`${t('plan.editarItem')} ${nombre}`} onPress={onEditar} variante="secundario" />
      <Boton titulo={t('plan.borrar')} accessibilityLabel={`${t('plan.borrar')} ${nombre}`} onPress={onBorrar} variante="peligro" />
    </View>
  );
}

function VistaPlan({ ir }: { ir: (v: Vista) => void }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const plan = usePlanStore((s) => s.plan);
  const yo = useYoStore((s) => s.personaId);
  if (!plan) {
    return (
      <>
        <Text style={{ color: tema.textoSuave, fontSize: tema.tipografia.cuerpo }}>{t('plan.vacio')}</Text>
        <Boton titulo={t('plan.crear')} onPress={() => ir({ tipo: 'plan' })} />
        <Boton titulo={t('plan.unirse')} onPress={() => ir({ tipo: 'unirse' })} />
      </>
    );
  }
  const store = usePlanStore.getState();
  const roles = [...new Set([...ROLES_PREDEFINIDOS, ...plan.personas.map((p) => p.rol)])];

  const borrarPersona = (id: string, nombre: string) =>
    Alert.alert(t('plan.borrarPersonaTitulo'), `${nombre}. ${t('plan.borrarPersonaAviso')}`, [
      { text: t('plan.cancelar'), style: 'cancel' },
      { text: t('plan.borrar'), style: 'destructive', onPress: () => store.eliminarPersona(id) },
    ]);

  const borrarContacto = (id: string, nombre: string) =>
    Alert.alert(t('plan.borrarContactoTitulo'), `${nombre}. ${t('plan.borrarContactoAviso')}`, [
      { text: t('plan.cancelar'), style: 'cancel' },
      { text: t('plan.borrar'), style: 'destructive', onPress: () => store.eliminarContacto(id) },
    ]);

  const compartir = () => {
    // Los planes antiguos y el demo no tienen código de grupo; el QR lo necesita.
    if (!plan.codigoGrupo) store.actualizarPlan({ codigoGrupo: nuevoCodigoGrupo() });
    ir({ tipo: 'compartir' });
  };

  return (
    <>
      <Dato titulo={t('plan.lugar')} valor={plan.nombreLugar} />
      <Dato titulo={t('plan.puntoEncuentro')} valor={plan.puntoEncuentro} />
      {plan.rutaEvacuacion ? <Dato titulo={t('plan.ruta')} valor={plan.rutaEvacuacion} /> : null}
      {plan.numeroEmergencias ? <Dato titulo={t('plan.numeroEmergencias')} valor={plan.numeroEmergencias} /> : null}
      <Boton titulo={t('plan.editar')} onPress={() => ir({ tipo: 'plan' })} />
      <Boton titulo={t('plan.compartir')} onPress={compartir} />
      <Boton titulo={t('plan.unirse')} onPress={() => ir({ tipo: 'unirse' })} />
      <Boton
        variante="secundario"
        titulo={t('plan.cercaDeMi')}
        accessibilityLabel={t('plan.cercaDeMiAyuda')}
        onPress={() => navigation.navigate('CercaDeMi')}
      />

      <Text accessibilityRole="header" style={styles.seccion}>{t('plan.contactos')}</Text>
      {plan.contactos.length === 0 ? <Text style={{ color: tema.textoSuave }}>{t('plan.sinContactos')}</Text> : null}
      {plan.contactos.map((c) => (
        <View key={c.id} style={styles.item}>
          <Tarjeta titulo={c.nombre} descripcion={[c.relacion, c.telefono].filter(Boolean).join(' · ')} />
          <Boton
            titulo={t('plan.llamar')}
            accessibilityLabel={`${t('plan.llamarA')} ${c.nombre}`}
            onPress={() => Linking.openURL(`tel:${c.telefono.replace(/\s/g, '')}`)}
          />
          <Acciones nombre={c.nombre} onEditar={() => ir({ tipo: 'contacto', id: c.id })} onBorrar={() => borrarContacto(c.id, c.nombre)} />
        </View>
      ))}
      <Boton titulo={t('plan.agregarContacto')} onPress={() => ir({ tipo: 'contacto' })} />

      <Text accessibilityRole="header" style={styles.seccion}>{t('plan.personas')}</Text>
      {plan.personas.length === 0 ? <Text style={{ color: tema.textoSuave }}>{t('plan.sinPersonas')}</Text> : null}
      {plan.personas.map((p) => (
        <View key={p.id} style={styles.item}>
          <Tarjeta titulo={p.nombre} descripcion={p.rol} />
          <Boton
            variante={yo === p.id ? 'principal' : 'secundario'}
            titulo={t(yo === p.id ? 'plan.esYo' : 'plan.soyYo')}
            accessibilityLabel={`${t('plan.soyYo')}: ${p.nombre}`}
            onPress={() => useYoStore.getState().elegir(yo === p.id ? null : p.id)}
          />
          <Acciones nombre={p.nombre} onEditar={() => ir({ tipo: 'persona', id: p.id })} onBorrar={() => borrarPersona(p.id, p.nombre)} />
        </View>
      ))}
      <Boton titulo={t('plan.agregarPersona')} onPress={() => ir({ tipo: 'persona' })} />

      <Text accessibilityRole="header" style={styles.seccion}>{t('plan.resumenRoles')}</Text>
      {roles.map((r) => (
        <Dato
          key={r}
          titulo={r}
          valor={plan.personas.filter((p) => p.rol === r).map((p) => p.nombre).join(', ') || t('plan.sinAsignar')}
        />
      ))}
    </>
  );
}

export default function Plan() {
  const params = useRoute<RouteProp<TabsParamList, 'Plan'>>().params;
  const vistaDe = (p: typeof params): Vista => (p?.accion ? { tipo: p.accion === 'crear' ? 'plan' : 'unirse' } : { tipo: 'ver' });
  const [vista, setVista] = useState<Vista>(() => vistaDe(params));
  const [paramsVistos, setParamsVistos] = useState(params);
  const volver = useCallback(() => setVista({ tipo: 'ver' }), []);
  // Inicio abre directamente el formulario o el escáner (llega con params nuevos cada vez).
  if (params !== paramsVistos) {
    setParamsVistos(params);
    if (params?.accion) setVista(vistaDe(params));
  }
  const enVistaPrincipal = vista.tipo === 'ver';
  // Atrás de Android: de un formulario o del escáner a la vista principal.
  useFocusEffect(
    useCallback(() => {
      if (enVistaPrincipal) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        volver();
        return true;
      });
      return () => sub.remove();
    }, [enVistaPrincipal, volver]),
  );
  // Al salir de la pestaña se vuelve a la vista principal (y se apaga la cámara).
  useFocusEffect(useCallback(() => volver, [volver]));
  return (
    <Pantalla>
      <Encabezado titulo={t('plan.titulo')} />
      {vista.tipo === 'ver' ? <AvisoEjemplo /> : null}
      {vista.tipo === 'ver' ? <VistaPlan ir={setVista} /> : null}
      {vista.tipo === 'plan' ? <FormPlan onTerminar={volver} /> : null}
      {vista.tipo === 'contacto' ? <FormContacto id={vista.id} onTerminar={volver} /> : null}
      {vista.tipo === 'persona' ? <FormPersona id={vista.id} onTerminar={volver} /> : null}
      {vista.tipo === 'compartir' ? <CompartirPlan onTerminar={volver} /> : null}
      {vista.tipo === 'unirse' ? <UnirsePlan onTerminar={volver} /> : null}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: tema.espaciado.m },
  item: { gap: tema.espaciado.s },
  marco: { backgroundColor: '#FFFFFF', padding: tema.espaciado.l, borderRadius: tema.radios.m, alignSelf: 'center' },
  seccion: { color: tema.texto, fontSize: tema.tipografia.seccion, fontWeight: '700', marginTop: tema.espaciado.m },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tema.espaciado.s },
  chip: { minHeight: OBJETIVO_TACTIL_MIN, borderWidth: 1, borderRadius: tema.radios.s, paddingHorizontal: tema.espaciado.l, justifyContent: 'center' },
});
