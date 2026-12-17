# Alerta Verde

App Android de preparación ante desastres que funciona **100 % sin conexión**: guías por tipo de evento, botiquín con fechas de vencimiento, plan familiar/de lugar, modo emergencia y check-in por QR en el punto de encuentro.

## Funciones

- **Guías** por tipo de evento (sismo, incendio, inundación, tormenta, corte de energía), con checklist; contenido local en JSON.
- **Botiquín**: ítems, cantidades y fecha de vencimiento con notificación local y botón «Probar aviso de vencimiento».
- **Plan**: punto de encuentro, ruta de evacuación, contactos, personas y roles.
- **Modo emergencia**: pasos clave del evento, punto de encuentro, contador, llamadas y aviso por SMS a todos los contactos del plan (la app abre la de mensajes con el texto escrito y la persona pulsa enviar; no pide permiso de SMS); con «Simular emergencia» para practicar.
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
- **Compartir el plan**: «Compartir plan» muestra un QR (`alertaverde://plan?v=1&d=<plan en JSON>`) con todo el plan y el código de grupo; «Unirse a un plan» lo escanea y, tras confirmar, reemplaza el plan del teléfono. El plan conserva su id, así que el check-in funciona entre teléfonos. Los cambios posteriores no se sincronizan: se vuelve a compartir. Al importar el mismo plan se conservan las llegadas; con otro plan el check-in empieza de cero.
- **Permisos Android**: `CAMERA` (leer QR), `POST_NOTIFICATIONS` (vencimientos), `VIBRATE` y, para «Cerca de mí», `BLUETOOTH_SCAN`, `BLUETOOTH_CONNECT`, `BLUETOOTH_ADVERTISE` (Android 12+) y ubicación (solo Android 8 a 11). El resto (micrófono, almacenamiento) está bloqueado en `app.json` (`blockedPermissions`).

## Bluetooth: «Cerca de mí» (Fase 2)

Cada teléfono anuncia por Bluetooth Low Energy un dato anónimo y escanea los de otros: se abre desde Inicio o desde Plan. La pantalla muestra «N personas de tu grupo cerca», cada una por su nombre, con su estado (estoy bien / necesito ayuda) y una distancia **aproximada** en categorías. Funciona sin internet.

### Cómo funciona

- **Grupo**: cada plan tiene un código de 8 caracteres (se crea con el plan; los planes antiguos lo reciben al compartirlos o al entrar por primera vez en «Cerca de mí»). El código viaja en el QR del plan: quien se une al plan queda en el mismo grupo.
- **«Soy yo»**: cada teléfono guarda, solo en él (no viaja en el QR del plan), qué persona del plan es. Se elige la primera vez que se abre «Cerca de mí» («Todavía no» lo deja para después) y se cambia en Plan, en la lista de personas. Se conserva al reimportar el mismo plan si la persona sigue en él; se borra al importar otro plan, al borrar a la persona o al borrar el plan.
- **Por el aire** viaja solo: UUID de servicio de Alerta Verde (`6f1a7c10-5b0e-4c52-9d1e-a1e47a0b3f01`) y 8 bytes de datos de fabricante: hash de 24 bits del código de grupo (3 bytes), referencia de la persona (2 bytes), id aleatorio de 16 bits (2 bytes, nuevo en cada sesión) y estado (1 byte). Con el UUID son 30 de los 31 bytes del anuncio. La referencia es un hash de 16 bits del id de la persona en el plan (`0000` = sin «soy yo»); no depende del orden de la lista y solo se entiende con el plan: cada teléfono la busca entre sus personas y muestra el nombre, o «Alguien de tu grupo» si no la encuentra o es ambigua. Ningún nombre ni teléfono. **Cambió el formato**: los teléfonos con la versión anterior y los nuevos no se ven entre sí.
- **Escaneo** con `react-native-ble-plx`, filtrado por ese servicio. Se cuentan los dispositivos del mismo grupo vistos en los últimos 30 s; el RSSI se suaviza (media exponencial, α = 0,3).
- **Anuncio** con un Expo Module local (`modules/alerta-verde-advertiser`, `BluetoothLeAdvertiser` de Android), no con `react-native-ble-advertiser`: ese paquete no se actualiza desde 2022 y la app usa la nueva arquitectura de React Native.
- **Permisos**: una pantalla explica por qué antes de pedirlos. Android 12+: `BLUETOOTH_SCAN` (con `neverForLocation`) y `BLUETOOTH_CONNECT` son necesarios para escanear; `BLUETOOTH_ADVERTISE` solo para anunciarse: si se niega, se escanea igual y aparece «Este teléfono puede ver a otros pero no anunciarse». Si se niegan los de escaneo, el botón abre Ajustes (al volver se revisan de nuevo). Android 8 a 11: ubicación (`maxSdkVersion` 30); la app no la usa para localizar. Se declaran con config plugins, sin editar `android/`.
- **Ahorro de batería**: la detección se detiene al salir de la pantalla o al pasar la app a segundo plano; hay que pulsar «Iniciar detección» de nuevo.
- **Degradación**: Bluetooth apagado, permiso negado o teléfono sin anuncio muestran un mensaje claro («Este teléfono puede ver a otros pero no anunciarse»); si puede, sigue escaneando. El resto de la app no se ve afectado.

### Distancia aproximada (umbrales)

| Categoría | RSSI suavizado |
|---|---|
| Muy cerca | ≥ -60 dBm |
| Cerca | de -60 a -80 dBm |
| Lejos | < -80 dBm |

**La distancia es aproximada**: el RSSI varía con el modelo del teléfono, paredes, cuerpos, la caja y la orientación. Nunca se muestran metros.

### Cómo probarla (dos teléfonos con el APK)

- [ ] En ambos: instala el APK.
- [ ] Teléfono A: Plan → «Compartir plan». Teléfono B: Plan → «Unirse a un plan», escanea y confirma. Abre «Cerca de mí» en ambos (desde Inicio y desde Plan) y comprueba que muestran el mismo código.
- [ ] En cada uno elige una persona distinta en «¿Quién eres en este plan?». Antes de iniciar, la pantalla dice «Detección detenida», no «0 personas».
- [ ] Ambos: lee la explicación, concede los permisos (en Android 12+ los tres de Bluetooth) y pulsa «Iniciar detección».
- [ ] En menos de 30 s cada uno lista al otro por su nombre («Ana · Está bien · Muy cerca»).
- [ ] En Plan, cambia «Soy yo» en uno; detén e inicia la detección en ambos y comprueba que el otro ve el nombre nuevo.
- [ ] Un teléfono con «Todavía no» (sin «soy yo») aparece en el otro como «Alguien de tu grupo».
- [ ] Sin plan, «Cerca de mí» explica qué falta y «Ir a Plan» lleva a Plan.
- [ ] Cambia el estado en uno («Necesito ayuda») y comprueba que el otro lo ve cambiar.
- [ ] Aleja los teléfonos y observa que la categoría pasa de «Muy cerca» a «Cerca»/«Lejos».
- [ ] Un tercer teléfono (o uno de los dos) con **otro** código de grupo no debe aparecer en la lista.
- [ ] Apaga el Bluetooth: aparece el aviso y la app sigue funcionando; al encenderlo, la detección se reanuda.
- [ ] Niega los permisos de escaneo (o revócalos en ajustes): aparece el mensaje de permiso negado y el botón «Abrir ajustes» (ya no «Entendido, continuar»).
- [ ] Si el sistema permite negar solo el permiso de anunciar (Android 12+): la detección escanea igual y aparece el aviso de que no puede anunciarse.
- [ ] Si algún teléfono no puede anunciarse: aparece «Este teléfono puede ver a otros pero no anunciarse» y sigue escaneando.
- [ ] Sal de la pantalla o manda la app a segundo plano: la detección se detiene.

### Dispositivos probados

Completa una fila por teléfono probado:

| Modelo | Versión de Android | ¿Anuncia? | ¿Escanea? | Aparece en <30 s | Observaciones |
|---|---|---|---|---|---|
| _(pendiente)_ | | | | | |
| _(pendiente)_ | | | | | |

### Limitaciones

- El APK de release con la Fase 2 se generó en local (`assembleRelease`), con los permisos Bluetooth verificados en su manifiesto y el módulo de anuncio incluido, y hay tests unitarios; **la prueba en teléfonos reales sigue pendiente**. Anota aquí las limitaciones que observes.
- No todos los teléfonos pueden anunciar (depende del chip y del fabricante); esos solo ven a los demás.
- Con el anuncio en baja potencia y con obstáculos, el alcance real puede ser de pocos metros.
- No funciona con la app en segundo plano ni con la pantalla bloqueada (decisión de ahorro de batería).
- Los dispositivos de otro grupo se descartan por el hash de 24 bits; una colisión es posible pero muy improbable.
- Solo Android; sin iOS.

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
- [ ] **Aviso por SMS**: con 2 o más contactos, «Avisar a mis contactos» y cada mensaje abren la app de mensajes con todos los destinatarios y el texto (en un simulacro empieza con «[SIMULACRO]»).
- [ ] **Simular emergencia**: debe verse la marca SIMULACRO.
- [ ] **Compartir el plan** (dos teléfonos con planes creados por separado): B se une al plan de A y queda con el mismo lugar, punto de encuentro, contactos y personas; cancelar el aviso no cambia nada. Después, A escanea en Check-in el «Mi QR» de una persona mostrado en B.
- [ ] **Check-in QR**: muestra el QR de una persona y escanéalo con otro teléfono (permite la cámara); comprueba el registro y la vibración; prueba también marcar a mano y «Reiniciar check-in».
- [ ] Cierra la app desde recientes y reábrela: botiquín, plan y check-ins siguen ahí.
- [ ] **Notificación de vencimiento real**: pon un ítem que venza pronto y comprueba que llega el aviso programado.

## Límites conocidos

- Solo Android 8+; sin iOS ni Expo Go.
- Aviso por SMS: alguna app de mensajes puede tomar solo el primer destinatario; revisa la lista antes de enviar.
- «Cerca de mí» (Bluetooth) está en la Fase 2; ver la sección Bluetooth. APK generado; pendiente de probar en dos teléfonos reales.
- Los datos no tienen copia de seguridad: desinstalar la app los borra.
- Ícono y splash son provisionales (círculo `#3DDC84` sobre `#0B1220`).
- El build local de release se firma con la clave de depuración salvo que sigas la sección de firma.
