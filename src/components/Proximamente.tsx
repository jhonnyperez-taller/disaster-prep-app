import { t } from '../i18n';
import { Encabezado } from './Encabezado';
import { Pantalla } from './Pantalla';
import { Tarjeta } from './Tarjeta';

// Marcador para pantallas que aún no existen.
export function Proximamente({ titulo }: { titulo: string }) {
  return (
    <Pantalla>
      <Encabezado titulo={titulo} />
      <Tarjeta titulo={t('comun.proximamente')} />
    </Pantalla>
  );
}
