import { CameraView, useCameraPermissions } from 'expo-camera';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { t } from '../i18n';
import { Boton } from './Boton';
import { Tema, temaNormal } from './tema';

type Props = {
  onLeido: (contenido: string) => void; // se llama una vez por lectura
  onCerrar: () => void;
  tema?: Tema;
};

// Escáner QR reutilizable: explica el permiso antes de pedirlo y ofrece ajustes si se niega.
export function EscanerQr({ onLeido, onCerrar, tema = temaNormal }: Props) {
  const [permiso, pedir] = useCameraPermissions();

  if (!permiso) return null;

  if (!permiso.granted) {
    const negado = !permiso.canAskAgain;
    return (
      <View style={styles.centro}>
        <Text style={{ color: tema.texto, fontSize: 16 }}>{negado ? t('escaner.denegado') : t('escaner.explicacion')}</Text>
        {negado ? (
          <Boton titulo={t('escaner.ajustes')} onPress={() => Linking.openSettings()} />
        ) : (
          <Boton titulo={t('escaner.permitir')} onPress={pedir} />
        )}
        <Boton titulo={t('escaner.cerrar')} onPress={onCerrar} tema={{ ...tema, acento: tema.superficie, textoSobreAcento: tema.texto }} />
      </View>
    );
  }

  return (
    <View style={styles.centro}>
      <View style={styles.camara} accessibilityLabel={t('escaner.apuntar')}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => onLeido(data)}
        />
      </View>
      <Text style={{ color: tema.textoSuave, fontSize: 16 }}>{t('escaner.apuntar')}</Text>
      <Boton titulo={t('escaner.cerrar')} onPress={onCerrar} tema={{ ...tema, acento: tema.superficie, textoSobreAcento: tema.texto }} />
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { gap: 12 },
  camara: { height: 320, borderRadius: 16, overflow: 'hidden' },
});
