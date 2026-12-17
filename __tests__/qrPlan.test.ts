import { planDemo } from '../src/data/demo';
import { useCheckinStore } from '../src/storage/checkinStore';
import { usePlanStore } from '../src/storage/planStore';
import { useYoStore } from '../src/storage/yoStore';
import { analizarQrPlan, contenidoQrPlan, importarPlan, MAX_QR } from '../src/storage/qrPlan';
import type { Plan } from '../src/storage/tipos';

const plan: Plan = { ...planDemo(), codigoGrupo: 'ABCD2345' };

test('el plan va y vuelve completo por el QR, en ASCII y dentro de la capacidad', () => {
  const conSignos = { ...plan, puntoEncuentro: 'Árbol de la peña & "kiosco" 100% 🌳\nesquina' };
  const contenido = contenidoQrPlan(conSignos);
  expect(contenido.startsWith('alertaverde://plan?v=1&d=')).toBe(true);
  expect(contenido).toMatch(/^[\x20-\x7e]*$/);
  expect(contenido.length).toBeLessThan(MAX_QR);
  expect(analizarQrPlan(contenido)).toEqual({ ok: true, plan: conSignos });
});

test('un QR que no es de un plan se rechaza', () => {
  for (const x of ['hola', 'alertaverde://checkin?plan=a&persona=b', 'alertaverde://plan?', 'alertaverde://plan?d={}']) {
    expect(analizarQrPlan(x)).toEqual({ ok: false, motivo: 'formato' });
  }
});

test('una versión de formato desconocida se rechaza', () => {
  expect(analizarQrPlan(contenidoQrPlan(plan).replace('v=1', 'v=2'))).toEqual({ ok: false, motivo: 'version' });
});

test('un plan con datos incompletos se rechaza', () => {
  const incompletos = [
    contenidoQrPlan(plan).slice(0, -5),
    'alertaverde://plan?v=1',
    'alertaverde://plan?v=1&d=null',
    contenidoQrPlan({ ...plan, id: '' }),
    contenidoQrPlan({ ...plan, codigoGrupo: undefined }),
    contenidoQrPlan({ ...plan, personas: undefined as never }),
    contenidoQrPlan({ ...plan, personas: [{ id: 'x', nombre: 'Sin rol' } as never] }),
    contenidoQrPlan({ ...plan, contactos: [null as never] }),
  ];
  for (const x of incompletos) expect(analizarQrPlan(x)).toEqual({ ok: false, motivo: 'incompleto' });
});

test('reimportar el mismo plan conserva las llegadas de quienes siguen en él', () => {
  usePlanStore.setState({ plan });
  useCheckinStore.setState({ llegadas: { 'demo-persona-1': 'h1', 'demo-persona-2': 'h2' } });
  const actualizado = { ...plan, nombreLugar: 'Otro lugar', personas: plan.personas.slice(1) };
  importarPlan(actualizado);
  expect(usePlanStore.getState().plan).toEqual(actualizado);
  expect(useCheckinStore.getState().llegadas).toEqual({ 'demo-persona-2': 'h2' });
});

test('importar un plan distinto deja el check-in en cero', () => {
  usePlanStore.setState({ plan });
  useCheckinStore.setState({ llegadas: { 'demo-persona-1': 'h1' } });
  importarPlan({ ...plan, id: 'otro' });
  expect(usePlanStore.getState().plan!.id).toBe('otro');
  expect(useCheckinStore.getState().llegadas).toEqual({});
});

describe('«soy yo» al importar', () => {
  beforeEach(() => useYoStore.setState({ personaId: 'demo-persona-2' }));

  test('el mismo plan lo conserva si la persona sigue en él', () => {
    usePlanStore.setState({ plan });
    importarPlan({ ...plan, nombreLugar: 'Otro lugar' });
    expect(useYoStore.getState().personaId).toBe('demo-persona-2');
  });

  test('se borra si la persona ya no está en el plan', () => {
    usePlanStore.setState({ plan });
    importarPlan({ ...plan, personas: plan.personas.filter((p) => p.id !== 'demo-persona-2') });
    expect(useYoStore.getState().personaId).toBeNull();
  });

  test('se borra al importar otro plan, aunque tenga la misma persona', () => {
    usePlanStore.setState({ plan });
    importarPlan({ ...plan, id: 'otro' });
    expect(useYoStore.getState().personaId).toBeNull();
  });

  test('se borra al eliminar a esa persona o al borrar el plan', () => {
    usePlanStore.setState({ plan });
    usePlanStore.getState().eliminarPersona('demo-persona-1');
    expect(useYoStore.getState().personaId).toBe('demo-persona-2');
    usePlanStore.getState().eliminarPersona('demo-persona-2');
    expect(useYoStore.getState().personaId).toBeNull();
    useYoStore.setState({ personaId: 'demo-persona-3' });
    usePlanStore.getState().borrarPlan();
    expect(useYoStore.getState().personaId).toBeNull();
  });
});
