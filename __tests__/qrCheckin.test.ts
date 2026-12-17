import { planDemo } from '../src/data/demo';
import { useCheckinStore } from '../src/storage/checkinStore';
import { analizarQr, contenidoQr, filtrarLectura, VENTANA_REPETIDA_MS } from '../src/storage/qrCheckin';

const plan = planDemo();

test('un QR válido del plan devuelve la persona', () => {
  const r = analizarQr(contenidoQr(plan.id, 'demo-persona-2'), plan);
  expect(r).toEqual({ ok: true, persona: plan.personas[1] });
  expect(contenidoQr('demo-plan', 'demo-persona-2')).toBe(
    'alertaverde://checkin?plan=demo-plan&persona=demo-persona-2',
  );
});

test('un QR de otro plan se rechaza', () => {
  expect(analizarQr(contenidoQr('otro', 'demo-persona-1'), plan)).toEqual({ ok: false, motivo: 'otroPlan' });
});

test('un QR mal formado se rechaza', () => {
  for (const x of ['hola', 'https://x.com?plan=demo-plan&persona=a', 'alertaverde://checkin?plan=demo-plan', 'alertaverde://checkin?plan=%E0%A4%A&persona=x']) {
    expect(analizarQr(x, plan)).toEqual({ ok: false, motivo: 'formato' });
  }
});

test('un QR de una persona borrada se rechaza', () => {
  expect(analizarQr(contenidoQr(plan.id, 'borrada'), plan)).toEqual({ ok: false, motivo: 'personaBorrada' });
});

test('marcar dos veces no cambia nada; desmarcar y reiniciar', () => {
  const s = useCheckinStore.getState();
  s.reiniciar();
  s.marcar('a');
  const hora = useCheckinStore.getState().llegadas.a;
  s.marcar('a');
  expect(Object.keys(useCheckinStore.getState().llegadas)).toEqual(['a']);
  expect(useCheckinStore.getState().llegadas.a).toBe(hora);
  s.marcar('b');
  s.desmarcar('a');
  expect(Object.keys(useCheckinStore.getState().llegadas)).toEqual(['b']);
  s.reiniciar();
  expect(useCheckinStore.getState().llegadas).toEqual({});
});

describe('filtrarLectura', () => {
  test('la primera lectura se procesa', () => {
    expect(filtrarLectura(null, 'a', 1000).procesar).toBe(true);
  });

  test('el mismo QR dentro de la ventana se ignora y renueva la marca', () => {
    const a = filtrarLectura(null, 'a', 0);
    const b = filtrarLectura(a.ultima, 'a', 2500);
    expect(b.procesar).toBe(false);
    expect(filtrarLectura(b.ultima, 'a', 5000).procesar).toBe(false); // sigue delante de la cámara
  });

  test('el mismo QR pasada la ventana vuelve a procesarse', () => {
    const a = filtrarLectura(null, 'a', 0);
    expect(filtrarLectura(a.ultima, 'a', VENTANA_REPETIDA_MS).procesar).toBe(true);
  });

  test('un QR distinto se procesa enseguida', () => {
    const a = filtrarLectura(null, 'a', 0);
    expect(filtrarLectura(a.ultima, 'b', 10).procesar).toBe(true);
  });
});
