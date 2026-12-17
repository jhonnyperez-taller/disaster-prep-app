import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Text } from 'react-native';

import { rellenar, t } from '../i18n';
import type { RootStackParamList } from '../navigation/tipos';
import { usePlanStore } from '../storage/planStore';
import { useYoStore } from '../storage/yoStore';
import { Boton } from './Boton';
import { temaNormal as tema } from './tema';

// «Mi QR» directo con el «soy yo» de este teléfono; si no está elegido, pide elegir primero.
export function BotonMiQr() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const plan = usePlanStore((s) => s.plan);
  const yo = useYoStore((s) => s.personaId);
  const [eligiendo, setEligiendo] = useState(false);

  if (!plan || plan.personas.length === 0) return null;

  const abrir = (personaId: string) => navigation.navigate('MiQr', { personaId });
  const miId = yo && plan.personas.some((p) => p.id === yo) ? yo : null;

  if (eligiendo && !miId) {
    return (
      <>
        <Text accessibilityRole="header" style={{ color: tema.texto, fontSize: tema.tipografia.subtitulo, fontWeight: '600' }}>
          {t('checkIn.quienEres')}
        </Text>
        {plan.personas.map((p) => (
          <Boton
            key={p.id}
            variante="secundario"
            titulo={p.nombre}
            accessibilityLabel={rellenar(t('checkIn.soyYoNombre'), { nombre: p.nombre })}
            onPress={() => {
              useYoStore.getState().elegir(p.id);
              setEligiendo(false);
              abrir(p.id);
            }}
          />
        ))}
      </>
    );
  }

  return <Boton variante="secundario" titulo={t('checkIn.miQr')} onPress={() => (miId ? abrir(miId) : setEligiendo(true))} />;
}
