import { estadoItem } from '../src/services/vencimiento';

const ahora = new Date(2026, 0, 10, 15, 30);
const enDias = (n: number) => new Date(2026, 0, 10 + n, 12).toISOString();

test('estado según días hasta el vencimiento', () => {
  expect(estadoItem(enDias(31), ahora)).toBe('vigente');
  expect(estadoItem(enDias(30), ahora)).toBe('porVencer');
  expect(estadoItem(enDias(0), ahora)).toBe('porVencer');
  expect(estadoItem(enDias(-1), ahora)).toBe('vencido');
  expect(estadoItem(undefined, ahora)).toBe('sinVencimiento');
});
