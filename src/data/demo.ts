import { t } from '../i18n';
import type { KitItem, Plan } from '../storage/tipos';
import { ROLES_PREDEFINIDOS } from './roles';

const DIA_MS = 24 * 60 * 60 * 1000;
const enDias = (ahora: Date, dias: number) => new Date(ahora.getTime() + dias * DIA_MS).toISOString();

export const ID_PLAN_DEMO = 'demo-plan';
export const esItemDemo = (i: { id: string }) => i.id.startsWith('demo-kit-');

export function planDemo(): Plan {
  return {
    id: ID_PLAN_DEMO,
    nombreLugar: t('demo.plan.nombreLugar'),
    puntoEncuentro: t('demo.plan.puntoEncuentro'),
    rutaEvacuacion: t('demo.plan.rutaEvacuacion'),
    numeroEmergencias: t('demo.plan.numeroEmergencias'),
    contactos: [
      { id: 'demo-contacto-1', nombre: t('demo.plan.contacto1'), telefono: '+57 300 000 0001', relacion: t('demo.plan.contacto1Relacion') },
      { id: 'demo-contacto-2', nombre: t('demo.plan.contacto2'), telefono: '+57 300 000 0002', relacion: t('demo.plan.contacto2Relacion') },
    ],
    personas: [
      { id: 'demo-persona-1', nombre: t('demo.plan.persona1'), rol: ROLES_PREDEFINIDOS[0] },
      { id: 'demo-persona-2', nombre: t('demo.plan.persona2'), rol: ROLES_PREDEFINIDOS[1] },
      { id: 'demo-persona-3', nombre: t('demo.plan.persona3'), rol: ROLES_PREDEFINIDOS[2] },
      { id: 'demo-persona-4', nombre: t('demo.plan.persona4'), rol: ROLES_PREDEFINIDOS[0] },
    ],
  };
}

// Un ítem vence 10 días después de `ahora` (primer arranque) y otro ya está vencido.
export function botiquinDemo(ahora: Date): KitItem[] {
  const u = (k: 'unidadLitros' | 'unidadPares' | 'unidadUnidades') => t(`demo.botiquin.${k}`);
  return [
    { id: 'demo-kit-venda', nombre: t('demo.botiquin.venda'), cantidad: 4, unidad: u('unidadUnidades') },
    { id: 'demo-kit-gasa', nombre: t('demo.botiquin.gasa'), cantidad: 10, unidad: u('unidadUnidades'), fechaVencimiento: enDias(ahora, -30) },
    { id: 'demo-kit-alcohol', nombre: t('demo.botiquin.alcohol'), cantidad: 1, unidad: u('unidadUnidades'), fechaVencimiento: enDias(ahora, 10) },
    { id: 'demo-kit-linterna', nombre: t('demo.botiquin.linterna'), cantidad: 2, unidad: u('unidadUnidades') },
    { id: 'demo-kit-agua', nombre: t('demo.botiquin.agua'), cantidad: 6, unidad: u('unidadLitros') },
    { id: 'demo-kit-pilas', nombre: t('demo.botiquin.pilas'), cantidad: 4, unidad: u('unidadPares') },
    { id: 'demo-kit-silbato', nombre: t('demo.botiquin.silbato'), cantidad: 1, unidad: u('unidadUnidades') },
    { id: 'demo-kit-medicinas', nombre: t('demo.botiquin.medicinas'), cantidad: 1 },
  ];
}
