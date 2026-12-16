package expo.modules.alertaverdeadvertiser

import android.bluetooth.BluetoothManager
import android.bluetooth.le.AdvertiseCallback
import android.bluetooth.le.AdvertiseData
import android.bluetooth.le.AdvertiseSettings
import android.content.Context
import android.os.ParcelUuid
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.UUID

// Anuncio BLE mínimo: UUID de servicio + datos de fabricante, sin conexión (no connectable).
class AlertaVerdeAdvertiserModule : Module() {
  private var callback: AdvertiseCallback? = null

  private val advertiser
    get() = (appContext.reactContext?.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)
      ?.adapter?.bluetoothLeAdvertiser

  private fun detener() {
    val cb = callback ?: return
    callback = null
    try {
      advertiser?.stopAdvertising(cb)
    } catch (_: SecurityException) {
    }
  }

  override fun definition() = ModuleDefinition {
    Name("AlertaVerdeAdvertiser")

    // true si el Bluetooth está encendido y el chip permite anunciar.
    Function("soportaAnuncio") { advertiser != null }

    AsyncFunction("iniciar") { uuid: String, companyId: Int, datos: List<Int>, promise: Promise ->
      detener()
      val adv = advertiser
      if (adv == null) {
        promise.reject(CodedException("ERR_SIN_ANUNCIO", "El teléfono no puede anunciar por Bluetooth", null))
        return@AsyncFunction
      }
      val ajustes = AdvertiseSettings.Builder()
        .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
        .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_MEDIUM)
        .setConnectable(false)
        .build()
      val paquete = AdvertiseData.Builder()
        .setIncludeDeviceName(false)
        .setIncludeTxPowerLevel(false)
        .addServiceUuid(ParcelUuid(UUID.fromString(uuid)))
        .addManufacturerData(companyId, ByteArray(datos.size) { datos[it].toByte() })
        .build()
      val cb = object : AdvertiseCallback() {
        override fun onStartSuccess(settingsInEffect: AdvertiseSettings) = promise.resolve(null)
        override fun onStartFailure(errorCode: Int) {
          callback = null
          promise.reject(CodedException("ERR_ANUNCIO", "Fallo al anunciar (código $errorCode)", null))
        }
      }
      callback = cb
      try {
        adv.startAdvertising(ajustes, paquete, cb)
      } catch (e: SecurityException) {
        callback = null
        promise.reject(CodedException("ERR_PERMISO", "Falta el permiso BLUETOOTH_ADVERTISE", e))
      }
    }

    AsyncFunction("detener") { detener() }

    OnDestroy { detener() }
  }
}
