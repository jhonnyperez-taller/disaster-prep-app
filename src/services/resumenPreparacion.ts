import { rellenar, t } from '../i18n';
import type { EstadoTarjeta } from '../components/Tarjeta';
import { estadoItem } from './vencimiento';
import type { KitItem, Plan } from '../storage/tipos';

export type ResumenTarjeta = {
  estado?: EstadoTarjeta; // sin estado: invitación a la acción
  texto: string;
  accesibilidad: string;
};

export type ResumenPreparacion = { plan: ResumenTarjeta; botiquin: ResumenTarjeta; checkin: ResumenTarjeta };

const cuenta = (n: number, uno: Parameters<typeof t>[0], otros: Parameters<typeof t>[0]) =>
  n === 1 ? t(uno) : rellenar(t(otros), { n });

export function resumenPreparacion(
  plan: Plan | null,
  items: KitItem[],
  llegadas: Record<string, string>,
  ahora: Date,
): ResumenPreparacion {
  const tarjeta = (titulo: string, texto: string, estado?: EstadoTarjeta): ResumenTarjeta => ({
    estado,
    texto,
    accesibilidad: `${titulo}: ${texto}`,
  });

  const primerUso = !plan && items.length === 0;
  let resumenPlan: ResumenTarjeta;
  if (!plan) {
    resumenPlan = primerUso ? tarjeta(t('inicio.plan'), t('inicio.crearPlan')) : tarjeta(t('inicio.plan'), t('inicio.sinPlan'), 'peligro');
  } else if (!plan.puntoEncuentro.trim()) {
    resumenPlan = tarjeta(t('inicio.plan'), t('inicio.faltaPunto'), 'aviso');
  } else {
    const texto = `${cuenta(plan.contactos.length, 'inicio.contactoUno', 'inicio.contactoOtros')} · ${cuenta(plan.personas.length, 'inicio.personaUna', 'inicio.personaOtras')}`;
    resumenPlan = tarjeta(t('inicio.plan'), texto, 'ok');
  }

  const estados = items.map((i) => estadoItem(i.fechaVencimiento, ahora));
  const vencidos = estados.filter((e) => e === 'vencido').length;
  const porVencer = estados.filter((e) => e === 'porVencer').length;
  let resumenKit: ResumenTarjeta;
  if (items.length === 0) {
    resumenKit = tarjeta(t('inicio.botiquin'), t('inicio.armarBotiquin'));
  } else if (vencidos + porVencer === 0) {
    resumenKit = tarjeta(t('inicio.botiquin'), t('inicio.todoVigente'), 'ok');
  } else {
    const partes = [
      vencidos ? cuenta(vencidos, 'inicio.vencidoUno', 'inicio.vencidoOtros') : '',
      porVencer ? rellenar(t('inicio.porVencer'), { n: porVencer }) : '',
    ].filter(Boolean);
    resumenKit = tarjeta(t('inicio.botiquin'), partes.join(', '), vencidos ? 'peligro' : 'aviso');
  }

  const personas = plan?.personas ?? [];
  const conCheckin = personas.filter((p) => llegadas[p.id]).length;
  const resumenCheckin = personas.length
    ? tarjeta(t('inicio.checkIn'), rellenar(t('inicio.conCheckin'), { n: conCheckin, m: personas.length }), conCheckin === personas.length ? 'ok' : undefined)
    : tarjeta(t('inicio.checkIn'), t('inicio.sinPersonas'));

  return { plan: resumenPlan, botiquin: resumenKit, checkin: resumenCheckin };
}
