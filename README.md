# Alerta Verde

App Android de preparación ante desastres que funciona **100 % sin conexión**: guías por tipo de evento, botiquín con fechas de vencimiento, plan familiar/de lugar, modo emergencia y check-in por QR en el punto de encuentro.

## Funciones

- **Guías** por tipo de evento (sismo, incendio, inundación, tormenta, corte de energía), con checklist; contenido local en JSON.
- **Botiquín**: ítems, cantidades y fecha de vencimiento con notificación local y botón «Probar aviso de vencimiento».
- **Plan**: punto de encuentro, ruta de evacuación, contactos, personas y roles.
- **Modo emergencia**: pasos clave del evento, punto de encuentro, contador y llamadas; con «Simular emergencia» para practicar.
- **Check-in por QR**: cada persona muestra su QR y se registra al escanearlo en el punto de encuentro.

## Requisitos

- Android 8 (API 26) o superior. **Solo Android**.
- Es un *development build* (`expo-dev-client`): **no funciona en Expo Go**.
- Para desarrollar: Node.js LTS y npm. Para compilar en local: JDK 17 y Android SDK.

## Instalación para desarrollo

```bash
npm install
npm run android     # compila e instala el development build (expo run:android)
npm start           # Metro con --dev-client
npm run typecheck && npm run lint && npm test
```

## Generar el APK

El APK se instala directamente en el teléfono, sin Play Store.

### Opción A: EAS Build (recomendada)

Requiere una cuenta de Expo. No hace falta ninguna clave en el repo.

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

El perfil `preview` (`eas.json`: `distribution: internal`, `android.buildType: apk`) produce un `.apk`; EAS entrega un enlace de descarga. El perfil `production` también produce `.apk`.

### Opción B: build local de release

Requiere **JDK 17** y **Android SDK** con `ANDROID_HOME` definido (p. ej. `export ANDROID_HOME=$HOME/Library/Android/sdk`).

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

El APK queda en `android/app/build/outputs/apk/release/app-release.apk`. La carpeta `android/` se regenera con `prebuild` y está ignorada por git.

#### Firma del build local

Por defecto el proyecto generado firma el release con la clave de depuración, suficiente para pruebas. Para firmar con tu propia clave:

1. Genera el keystore **fuera del repo** (los `*.keystore` y `*.jks` están en `.gitignore`):

   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore ~/claves/alerta-verde.keystore \
     -alias alerta-verde -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Define las variables (ver `.env.example`, sin valores; nunca subas un `.env` real):

   ```bash
   export ALERTA_VERDE_KEYSTORE_PATH=~/claves/alerta-verde.keystore
   export ALERTA_VERDE_KEYSTORE_PASSWORD=...
   export ALERTA_VERDE_KEY_ALIAS=alerta-verde
   export ALERTA_VERDE_KEY_PASSWORD=...
   ```

3. Tras `prebuild`, en `android/app/build.gradle` agrega en `signingConfigs` una entrada `release` que lea esas variables con `System.getenv(...)` (`storeFile file(System.getenv("ALERTA_VERDE_KEYSTORE_PATH"))`, `storePassword`, `keyAlias`, `keyPassword`) y cambia `signingConfig signingConfigs.debug` por `signingConfigs.release` dentro de `buildTypes.release`.

Guarda el keystore y sus contraseñas en un lugar seguro: si lo pierdes, no podrás actualizar la app instalada con otra firma.

## Instalar el APK en el teléfono

- **Orígenes desconocidos**: copia el `.apk` al teléfono, ábrelo y permite la instalación desde esa app (Ajustes → Seguridad / Instalar apps desconocidas).
- **adb**: con depuración USB activa, `adb install -r ruta/al/archivo.apk`.

## Decisiones del modo offline

- **No hay red**: la app no hace ninguna llamada de red; se verifica buscando `fetch`, `axios`, `XMLHttpRequest` y `WebSocket` en `src/` sin resultados. Funciona igual en modo avión. El permiso `INTERNET` no se bloquea porque el development build lo necesita para conectarse a Metro.
- **«Personalizar con IA» se omitió**: sin servidor propio, la clave del proveedor de IA quedaría dentro del APK y sería extraíble. Por eso no hay secretos en el repo ni en el APK.
- **Almacenamiento local**: botiquín, plan y check-ins viven en el teléfono (AsyncStorage). No se sincronizan ni hay copia de seguridad.
- **Permisos Android**: solo `CAMERA` (leer QR), `POST_NOTIFICATIONS` (vencimientos) y `VIBRATE`. El resto (micrófono, almacenamiento, Bluetooth y ubicación, con la salvedad de «Límites conocidos») está bloqueado en `app.json` (`blockedPermissions`); la Fase 2 (Bluetooth) deberá desbloquear los que necesite.

## Actualizar las guías validadas

Las guías son JSON locales; actualizarlas no requiere cambiar código:

1. Reemplaza el JSON de cada tipo en `src/data/guias/<tipo>.json` (`sismo`, `incendio`, `inundacion`, `tormenta`, `corte_energia`) por la versión validada. Esquema (definido en `src/data/guias.ts`):

   | Campo | Contenido |
   |---|---|
   | `tipo` | uno de `TIPOS_GUIA` |
   | `titulo` | texto no vacío |
   | `icono` | opcional, texto (emoji) |
   | `secciones` | `antes`, `durante`, `despues`: listas de pasos `{ "id", "texto" }`; los `id` son únicos en toda la guía |
   | `pasos_clave` | exactamente 5 textos (los usa el modo emergencia) |
   | `fuente` | texto no vacío |
   | `version` | semver, p. ej. `1.2.0` |
   | `estado` | `borrador` o `validado` |
   | `fecha_revision` | fecha ISO, p. ej. `2026-12-16` |

   **Una guía que no cumple el esquema no se muestra en la app.** Ejecuta `npm test` para comprobarlo antes de generar el APK.
2. Cambia `estado` a `"validado"`.
3. Sube `version` y actualiza `fecha_revision`.
4. Sube `version` y `android.versionCode` en `app.json` y regenera el APK (opción A o B).

Para **añadir un tipo nuevo** hay que tocar código: agregarlo a `TIPOS_GUIA` y su `import` del JSON en `src/data/guias.ts`.

## Checklist de verificación en el teléfono real

Marca cada punto con el APK instalado:

- [ ] Instala el APK y la app abre con el icono y la pantalla de inicio verde sobre azul oscuro.
- [ ] Activa el **modo avión** (también Wi-Fi y Bluetooth apagados) y mantenlo durante toda la prueba.
- [ ] Recorre las **guías**: abre cada una (antes/durante/después), marca y desmarca la checklist y usa «Reiniciar checklist».
- [ ] **Botiquín**: crea, edita y borra un ítem, asigna fecha de vencimiento; usa la plantilla sugerida y «Probar aviso de vencimiento» (concede el permiso de notificaciones).
- [ ] **Plan**: edita punto de encuentro, ruta, contactos y personas con roles.
- [ ] **Modo emergencia**: actívalo desde Inicio, revisa los pasos clave, el punto de encuentro, el contador, «Llamar a un contacto» y «Emergencias»; sal con «Salir».
- [ ] **Simular emergencia**: debe verse la marca SIMULACRO.
- [ ] **Check-in QR**: muestra el QR de una persona y escanéalo con otro teléfono (permite la cámara); comprueba el registro y la vibración; prueba también marcar a mano y «Reiniciar check-in».
- [ ] Cierra la app desde recientes y reábrela: botiquín, plan y check-ins siguen ahí.
- [ ] **Notificación de vencimiento real**: pon un ítem que venza pronto y comprueba que llega el aviso programado.

## Límites conocidos

- Solo Android 8+; sin iOS ni Expo Go.
- «Cerca de mí» (Bluetooth) sigue como «Próximamente» hasta la Fase 2; el APK actual no declara Bluetooth, aunque `react-native-ble-plx` sigue añadiendo `ACCESS_FINE_LOCATION` y `ACCESS_COARSE_LOCATION` (`uses-permission-sdk-23`), que `blockedPermissions` no puede quitar; la app nunca los solicita.
- Los datos no tienen copia de seguridad: desinstalar la app los borra.
- Ícono y splash son provisionales (círculo `#3DDC84` sobre `#0B1220`).
- El build local de release se firma con la clave de depuración salvo que sigas la sección de firma.
