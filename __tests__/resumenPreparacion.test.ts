import { resumenPreparacion } from '../src/services/resumenPreparacion';
import type { KitItem, Plan } from '../src/storage/tipos';

const ahora = new Date(2026, 0, 10, 15, 30);
const enDias = (n: number) => new Date(2026, 0, 10 + n, 12).toISOString();
const item = (id: string, dias?: number): KitItem => ({
  id,
  nombre: id,
  cantidad: 1,
  fechaVencimiento: dias === undefined ? undefined : enDias(dias),
});
const plan = (extra: Partial<Plan> = {}): Plan => ({
  id: 'p',
  nombreLugar: 'Casa',
  puntoEncuentro: 'Plaza',
  rutaEvacuacion: '',
  numeroEmergencias: '911',
  contactos: [{ id: 'c1', nombre: 'Ana', telefono: '1' }],
  personas: [
    { id: 'a', nombre: 'A', rol: 'x' },
    { id: 'b', nombre: 'B', rol: 'x' },
  ],
  ...extra,
});

test('primer uso: invita a la acción', () => {
  const r = resumenPreparacion(null, [], {}, ahora);
  expect(r.plan).toMatchObject({ texto: 'Creá tu plan', estado: undefined });
  expect(r.botiquin).toMatchObject({ texto: 'Armá tu botiquín', estado: undefined });
});

test('sin plan pero con botiquín: peligro', () => {
  expect(resumenPreparacion(null, [item('a', 90)], {}, ahora).plan).toMatchObject({ texto: 'Sin plan', estado: 'peligro' });
});

test('plan sin punto de encuentro: aviso', () => {
  expect(resumenPreparacion(plan({ puntoEncuentro: ' ' }), [], {}, ahora).plan).toMatchObject({
    texto: 'Falta el punto de encuentro',
    estado: 'aviso',
  });
});

test('plan completo con plurales', () => {
  expect(resumenPreparacion(plan(), [], {}, ahora).plan).toMatchObject({ texto: '1 contacto · 2 personas', estado: 'ok' });
  const uno = plan({ contactos: [], personas: [{ id: 'a', nombre: 'A', rol: 'x' }] });
  expect(resumenPreparacion(uno, [], {}, ahora).plan.texto).toBe('0 contactos · 1 persona');
});

test('botiquín con vencidos y por vencer', () => {
  const r = resumenPreparacion(null, [item('a', -1), item('b', -5), item('c', 10), item('d', 90)], {}, ahora);
  expect(r.botiquin).toEqual({ estado: 'peligro', texto: '2 vencidos, 1 por vencer', accesibilidad: 'Botiquín: 2 vencidos, 1 por vencer' });
  expect(resumenPreparacion(null, [item('a', -1), item('c', 10)], {}, ahora).botiquin.texto).toBe('1 vencido, 1 por vencer');
});

test('botiquín solo por vencer y todo vigente', () => {
  expect(resumenPreparacion(null, [item('a', 5)], {}, ahora).botiquin).toMatchObject({ texto: '1 por vencer', estado: 'aviso' });
  expect(resumenPreparacion(null, [item('a', 90), item('b')], {}, ahora).botiquin).toMatchObject({ texto: 'Todo vigente', estado: 'ok' });
});

test('check-in cuenta solo personas del plan', () => {
  const llegadas = { a: 'x', otra: 'y' };
  expect(resumenPreparacion(plan(), [], llegadas, ahora).checkin.texto).toBe('1 de 2 con check-in');
  expect(resumenPreparacion(plan(), [], { a: 'x', b: 'y' }, ahora).checkin.estado).toBe('ok');
  expect(resumenPreparacion(null, [], {}, ahora).checkin.texto).toBe('Sin personas en el plan');
});
