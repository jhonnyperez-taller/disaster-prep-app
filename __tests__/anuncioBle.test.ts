import {
  categoriaDistancia,
  codificarAnuncio,
  decodificarAnuncio,
  decodificarFabricante,
  hashGrupo,
  nuevoIdEfimero,
  personaPorRef,
  refPersona,
  SIN_PERSONA,
  registrarVisto,
  vigentes,
  VENTANA_MS,
} from '../src/services/anuncioBle';
import { normalizarCodigo, nuevoCodigoGrupo } from '../src/storage/grupo';

test('el anuncio se codifica en 8 bytes y se decodifica igual', () => {
  const a = { grupo: hashGrupo('ABCD2345'), persona: refPersona('demo-persona-2'), id: 'a1b2', estado: 'ayuda' as const };
  const bytes = codificarAnuncio(a);
  expect(bytes).toHaveLength(8);
  expect(decodificarAnuncio(bytes)).toEqual(a);
  expect(decodificarAnuncio(codificarAnuncio({ ...a, persona: SIN_PERSONA }))?.persona).toBe(SIN_PERSONA);
  expect(decodificarAnuncio(codificarAnuncio({ ...a, estado: 'bien' }))?.estado).toBe('bien');
});

test('datos de anuncio inválidos se descartan', () => {
  expect(decodificarAnuncio([1, 2, 3])).toBeNull();
  expect(decodificarAnuncio([0, 0, 0, 0, 0, 0, 0, 9])).toBeNull();
  expect(decodificarAnuncio([0, 0, 0, 0, 0, 0, 0, 0, 0])).toBeNull();
  expect(decodificarFabricante(null)).toBeNull();
  expect(decodificarFabricante('%%%')).toBeNull();
});

test('el dato de fabricante de ble-plx (base64 con id de compañía) se decodifica', () => {
  const a = { grupo: hashGrupo('ABCD2345'), persona: '0a0b', id: '0c0d', estado: 'bien' as const };
  const base64 = btoa(String.fromCharCode(0xff, 0xff, ...codificarAnuncio(a)));
  expect(decodificarFabricante(base64)).toEqual(a);
});

test('el hash del grupo es estable, corto y distingue grupos', () => {
  expect(hashGrupo('ABCD2345')).toBe(hashGrupo('ABCD2345'));
  expect(hashGrupo('ABCD2345')).toMatch(/^[0-9a-f]{6}$/);
  expect(hashGrupo('ABCD2345')).not.toBe(hashGrupo('ABCD2346'));
  expect(nuevoIdEfimero()).toMatch(/^[0-9a-f]{4}$/);
});

test('la persona se resuelve por su referencia, sin depender del orden; desconocida o ambigua da null', () => {
  const personas = [
    { id: 'p1', nombre: 'Ana' },
    { id: 'p2', nombre: 'Luis' },
  ];
  expect(refPersona('p1')).toMatch(/^[0-9a-f]{4}$/);
  expect(refPersona('p1')).not.toBe(SIN_PERSONA);
  expect(personaPorRef(personas, refPersona('p2'))?.nombre).toBe('Luis');
  expect(personaPorRef([...personas].reverse(), refPersona('p2'))?.nombre).toBe('Luis');
  expect(personaPorRef(personas, refPersona('otra'))).toBeNull();
  expect(personaPorRef(personas, SIN_PERSONA)).toBeNull();
  expect(personaPorRef([...personas, { id: 'p1', nombre: 'Copia' }], refPersona('p1'))).toBeNull();
});

test('un anuncio de otro grupo se distingue por el hash del grupo', () => {
  const a = { grupo: hashGrupo('ABCD2345'), persona: refPersona('p1'), id: '0001', estado: 'bien' as const };
  const b = decodificarAnuncio(codificarAnuncio({ ...a, grupo: hashGrupo('ABCD2346') }));
  expect(b?.grupo).not.toBe(a.grupo);
});

test('categoría por RSSI en los bordes -60 y -80', () => {
  expect(categoriaDistancia(-40)).toBe('muyCerca');
  expect(categoriaDistancia(-60)).toBe('muyCerca');
  expect(categoriaDistancia(-61)).toBe('cerca');
  expect(categoriaDistancia(-80)).toBe('cerca');
  expect(categoriaDistancia(-81)).toBe('lejos');
});

test('el RSSI se suaviza y solo cuentan los vistos en los últimos 30 s', () => {
  const a = { grupo: 'aaaaaa', persona: '0000', id: '1111', estado: 'bien' as const };
  let v = registrarVisto({}, a, -50, 0);
  v = registrarVisto(v, { ...a, estado: 'ayuda' }, -90, 1000);
  expect(v[a.id].rssi).toBeCloseTo(-62);
  expect(v[a.id].estado).toBe('ayuda');
  expect(vigentes(v, 1000 + VENTANA_MS)).toHaveLength(1);
  expect(vigentes(v, 1001 + VENTANA_MS)).toHaveLength(0);
});

test('código de grupo: generado y normalizado', () => {
  const c = nuevoCodigoGrupo();
  expect(normalizarCodigo(c)).toBe(c);
  expect(normalizarCodigo(` ${c.toLowerCase()} `)).toBe(c);
  expect(normalizarCodigo('corto')).toBeNull();
});
