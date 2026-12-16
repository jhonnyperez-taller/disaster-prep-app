import { requireOptionalNativeModule } from 'expo';

type Nativo = {
  soportaAnuncio(): boolean;
  iniciar(uuid: string, companyId: number, datos: number[]): Promise<void>;
  detener(): Promise<void>;
};

// Nulo si el módulo nativo no está (p. ej. en pruebas): se trata como «no soporta anunciar».
const nativo = requireOptionalNativeModule<Nativo>('AlertaVerdeAdvertiser');

export const soportaAnuncio = (): boolean => !!nativo?.soportaAnuncio();
export const iniciarAnuncio = (uuid: string, companyId: number, datos: number[]): Promise<void> =>
  nativo ? nativo.iniciar(uuid, companyId, datos) : Promise.reject(new Error('sin módulo'));
export const detenerAnuncio = (): Promise<void> => nativo?.detener() ?? Promise.resolve();
