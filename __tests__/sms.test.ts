import { enlaceSms, mensajesAviso } from '../src/services/sms';

test('todos los destinatarios sin espacios y el texto codificado', () => {
  expect(enlaceSms(['+52 55 1234 5678', '600 111 222'], 'Estoy bien', false)).toBe(
    'sms:+525512345678,600111222?body=Estoy%20bien',
  );
  expect(enlaceSms(['600111222'], 'Parque & fuente?', false)).toBe('sms:600111222?body=Parque%20%26%20fuente%3F');
});

test('en simulacro el texto empieza con [SIMULACRO]', () => {
  expect(enlaceSms(['600111222'], 'Estoy bien', true)).toBe('sms:600111222?body=%5BSIMULACRO%5D%20Estoy%20bien');
});

test('el punto de encuentro va en el texto', () => {
  expect(mensajesAviso(' Parque central ').map((m) => m.mensaje)).toEqual([
    'Estoy bien',
    'Estoy en el punto de encuentro: Parque central',
    'Necesito ayuda',
  ]);
});

test('sin punto de encuentro no se ofrece esa opción', () => {
  for (const punto of [undefined, '', '  ']) {
    expect(mensajesAviso(punto).map((m) => m.titulo)).toEqual(['Estoy bien', 'Necesito ayuda']);
  }
});
