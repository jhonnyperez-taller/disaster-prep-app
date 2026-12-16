import AsyncStorage from '@react-native-async-storage/async-storage';

import { planDemo } from '../src/data/demo';
import { usePlanStore } from '../src/storage/planStore';

beforeEach(async () => {
  usePlanStore.setState({ plan: planDemo() });
  await AsyncStorage.clear();
});

test('editar nombre o rol de una persona no cambia su id ni el del plan', () => {
  const { actualizarPersona, actualizarPlan } = usePlanStore.getState();
  actualizarPersona('demo-persona-1', { nombre: 'Ana María', rol: 'Cocina' });
  actualizarPlan({ nombreLugar: 'Oficina' });
  const plan = usePlanStore.getState().plan!;
  expect(plan.id).toBe('demo-plan');
  expect(plan.personas.map((p) => p.id)).toEqual(['demo-persona-1', 'demo-persona-2', 'demo-persona-3', 'demo-persona-4']);
  expect(plan.personas[0]).toMatchObject({ nombre: 'Ana María', rol: 'Cocina' });
});

test('editar un contacto conserva su id; añadir y borrar contactos y personas', () => {
  const s = usePlanStore.getState();
  s.actualizarContacto('demo-contacto-1', { telefono: '123' });
  const idC = s.agregarContacto({ nombre: 'X', telefono: '1' });
  const idP = s.agregarPersona({ nombre: 'Y', rol: 'Otro' });
  expect(usePlanStore.getState().plan!.contactos.map((c) => c.id)).toEqual(['demo-contacto-1', 'demo-contacto-2', idC]);
  s.eliminarContacto(idC);
  s.eliminarPersona(idP);
  const plan = usePlanStore.getState().plan!;
  expect(plan.contactos).toHaveLength(2);
  expect(plan.personas).toHaveLength(4);
  expect(plan.contactos[0].telefono).toBe('123');
});
