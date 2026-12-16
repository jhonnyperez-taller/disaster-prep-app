import { t } from '../i18n';

// Enlace sms: con todos los teléfonos y el texto ya escritos; la persona pulsa enviar en su app de mensajes.
export function enlaceSms(telefonos: string[], mensaje: string, simulacro: boolean): string {
  const destinatarios = telefonos.map((tel) => tel.replace(/\s/g, '')).join(',');
  const texto = simulacro ? `${t('modoEmergencia.prefijoSimulacro')}${mensaje}` : mensaje;
  return `sms:${destinatarios}?body=${encodeURIComponent(texto)}`;
}

// Mensajes que se ofrecen; el del punto de encuentro solo si el plan lo tiene.
export function mensajesAviso(puntoEncuentro: string | undefined): { titulo: string; mensaje: string }[] {
  const bien = t('modoEmergencia.estoyBien');
  const enPunto = t('modoEmergencia.enPunto');
  const ayuda = t('modoEmergencia.necesitoAyuda');
  const punto = puntoEncuentro?.trim();
  return [
    { titulo: bien, mensaje: bien },
    ...(punto ? [{ titulo: enPunto, mensaje: `${enPunto}: ${punto}` }] : []),
    { titulo: ayuda, mensaje: ayuda },
  ];
}
