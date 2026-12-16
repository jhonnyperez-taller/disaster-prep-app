# Alerta Verde

App Android de preparación ante desastres que funciona **100 % sin conexión**: guías por tipo de evento, botiquín con fechas de vencimiento, plan familiar/de lugar, modo emergencia y check-in por QR en el punto de encuentro.

## Funciones

- **Guías** por tipo de evento (contenido local en JSON).
- **Botiquín**: ítems, cantidades y fecha de vencimiento con notificación local.
- **Plan**: punto de encuentro, ruta de evacuación, contactos, personas y roles.
- **Modo emergencia**: acceso rápido al plan y a los números clave.
- **Check-in por QR**: cada persona muestra su QR y se registra al escanearlo en el punto de encuentro.

> Estado de esta rama: Plan y Check-in por QR están implementados; Guías, Botiquín y Modo emergencia aún son pantallas «Próximamente» y no hay notificaciones de vencimiento. Ver «Límites conocidos».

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

- **No hay red**: el APK de release no declara el permiso `INTERNET` y `src/` no contiene llamadas de red (`fetch`, `axios`, `XMLHttpRequest`, `WebSocket`). Funciona igual en modo avión.
- **«Personalizar con IA» se omitió**: sin servidor propio, la clave del proveedor de IA quedaría dentro del APK y sería extraíble. Por eso no hay secretos en el repo ni en el APK.
- **Almacenamiento local**: botiquín, plan y check-ins viven en el teléfono (AsyncStorage). No se sincronizan ni hay copia de seguridad.
- **Permisos Android**: solo `CAMERA` (leer QR), `POST_NOTIFICATIONS` (vencimientos) y `VIBRATE`. El resto (internet, micrófono, almacenamiento, ubicación, Bluetooth) está bloqueado en `app.json` (`blockedPermissions`); la Fase 2 (Bluetooth) deberá desbloquear los que necesite.

## Actualizar las guías validadas

Las guías son JSON locales; actualizarlas no requiere cambiar código:

1. Reemplaza los JSON de guías en el repo por la versión validada, respetando el esquema vigente.
2. Cambia el estado de cada guía a `validado`.
3. Sube la versión y la fecha del contenido.
4. Sube `version` y `android.versionCode` en `app.json` y regenera el APK (opción A o B).

> **Pendiente:** el módulo de guías (JSON y esquema) no está en esta rama, así que no se puede documentar aquí la ruta ni el esquema exactos. Completar este apartado cuando se integre.

## Checklist de verificación en el teléfono real

Marca cada punto con el APK instalado:

- [ ] Instala el APK y la app abre con el icono y la pantalla de inicio verde sobre azul oscuro.
- [ ] Activa el **modo avión** (también Wi-Fi y Bluetooth apagados) y mantenlo durante toda la prueba.
- [ ] Recorre las **guías**: abren y se leen sin red.
- [ ] **Botiquín**: crea, edita y borra un ítem; asigna una fecha de vencimiento.
- [ ] **Plan**: edita punto de encuentro, ruta, contactos y personas con roles.
- [ ] **Modo emergencia**: abre y muestra plan y números clave.
- [ ] **Check-in QR**: muestra el QR de una persona y escanéalo con otro teléfono (permite la cámara); comprueba el registro y la vibración.
- [ ] Cierra la app desde recientes y reábrela: botiquín, plan y check-ins siguen ahí.
- [ ] **Notificación de vencimiento**: pon un ítem que venza pronto, concede el permiso de notificaciones y comprueba que llega el aviso.

## Límites conocidos

- Solo Android 8+; sin iOS ni Expo Go.
- Guías, Botiquín, Modo emergencia y notificaciones de vencimiento aún no están en esta rama (pantallas «Próximamente»).
- «Cerca de mí» (Bluetooth) llega en la Fase 2; el APK actual no pide permisos de Bluetooth ni ubicación.
- Los datos no tienen copia de seguridad: desinstalar la app los borra.
- Ícono y splash son provisionales (círculo `#3DDC84` sobre `#0B1220`).
- El build local de release se firma con la clave de depuración salvo que sigas la sección de firma.
