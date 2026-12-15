// Id estable generado al crear; el check-in QR depende de que no cambie.
export function nuevoId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
