import type { Sesion } from '../storage/sesionStore';

// Línea única de emergencias de Colombia; se usa si el plan no tiene número.
export const NUMERO_EMERGENCIAS_DEFECTO = '123';

export const numeroEmergencias = (plan: { numeroEmergencias?: string } | null | undefined): string =>
  plan?.numeroEmergencias?.trim() || NUMERO_EMERGENCIAS_DEFECTO;

// Una emergencia real gana: pedirla con un simulacro abierto lo termina.
// Pedir un simulacro con una real abierta no la baja a simulacro.
export const terminaSimulacro = (sesion: Sesion | null, simulacroPedido: boolean): boolean =>
  !!sesion?.simulacro && !simulacroPedido;
