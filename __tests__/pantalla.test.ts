import { margenesSistema } from '../src/components/Pantalla';

const insets = { top: 30, bottom: 20 };

describe('margenesSistema', () => {
  it('pestañas: reserva arriba y no abajo', () => {
    expect(margenesSistema(insets, false, true, false)).toEqual({ arriba: 30, abajo: 0 });
  });
  it('stack con barra de título: no reserva arriba, sí abajo', () => {
    expect(margenesSistema(insets, true, false, false)).toEqual({ arriba: 0, abajo: 20 });
  });
  it('modal: reserva ambos aunque haya barras detrás', () => {
    expect(margenesSistema(insets, true, true, true)).toEqual({ arriba: 30, abajo: 20 });
  });
});
