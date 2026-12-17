import { numeroEmergencias, terminaSimulacro } from '../src/services/emergencia';

const real = { tipo: 'sismo' as const, activadaEn: 0, simulacro: false };
const simulacro = { ...real, simulacro: true };

describe('terminaSimulacro', () => {
  it('la emergencia real termina un simulacro abierto', () => expect(terminaSimulacro(simulacro, false)).toBe(true));
  it('un simulacro no baja una emergencia real', () => expect(terminaSimulacro(real, true)).toBe(false));
  it('no toca sesiones del mismo tipo ni la ausencia de sesión', () => {
    expect(terminaSimulacro(simulacro, true)).toBe(false);
    expect(terminaSimulacro(real, false)).toBe(false);
    expect(terminaSimulacro(null, false)).toBe(false);
  });
});

describe('numeroEmergencias', () => {
  it('usa 123 sin plan o sin número', () => {
    expect(numeroEmergencias(null)).toBe('123');
    expect(numeroEmergencias({ numeroEmergencias: '  ' })).toBe('123');
  });
  it('usa el número del plan', () => expect(numeroEmergencias({ numeroEmergencias: '911' })).toBe('911'));
});
