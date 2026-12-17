import { colores, type VarianteBoton } from '../src/components/Boton';
import { temaAltoContraste, temaNormal } from '../src/components/tema';

const luz = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const variantes: VarianteBoton[] = ['principal', 'secundario', 'peligro'];

describe.each([
  ['normal', temaNormal],
  ['alto contraste', temaAltoContraste],
])('contraste de botones, tema %s', (_n, tema) => {
  it.each(variantes)('variante %s llega a 4,5:1', (v) => {
    const c = colores(v, tema);
    expect(contraste(c.texto, c.fondo)).toBeGreaterThanOrEqual(4.5);
  });

  it('fantasma llega a 4,5:1 sobre el fondo', () => {
    expect(contraste(colores('fantasma', tema).texto, tema.fondo)).toBeGreaterThanOrEqual(4.5);
  });
});
