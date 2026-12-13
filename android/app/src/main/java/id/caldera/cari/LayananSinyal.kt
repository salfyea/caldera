package id.caldera.cari

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.bluetooth.BluetoothManager
import android.bluetooth.le.AdvertiseCallback
import android.bluetooth.le.AdvertiseData
import android.bluetooth.le.AdvertiseSettings
import android.bluetooth.le.BluetoothLeAdvertiser
import android.bluetooth.le.BluetoothLeScanner
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanFilter
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.Intent
import android.content.pm.ServiceInfo
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.Vibrator

/**
 * Pemancar dan pendengar Bluetooth. Berjalan sebagai layanan latar depan supaya tetap hidup
 * saat HP dikantongi. Aplikasi ini tidak punya izin internet: tidak ada yang dikirim ke server.
 */
@SuppressLint("MissingPermission")
class LayananSinyal : Service() {
    companion object {
        const val BERHENTI = "berhenti"
        private const val PABRIKAN = 0xFFFF
        private const val SELANG_MS = 1_000L
        private const val PINDAI_ULANG_MS = 10 * 60_000L
        private const val PAMIT_MS = 60_000L
    }

    private val jam = Handler(Looper.getMainLooper())
    private var pemancar: BluetoothLeAdvertiser? = null
    private var pemindai: BluetoothLeScanner? = null
    private var panggilanPancar: AdvertiseCallback? = null
    private var isiTerakhir: ByteArray? = null
    private var mulaiPindaiMs = 0L
    private var giliran = 0
    private var getarTerakhirMs = 0L
    private val sosDiberitahu = HashSet<Int>()

    private val pendengarLokasi = object : LocationListener {
        override fun onLocationChanged(baru: Location) = pakaiLokasi(baru)
        override fun onProviderEnabled(provider: String) {}
        override fun onProviderDisabled(provider: String) {}
        @Deprecated("Dipanggil Android lama")
        override fun onStatusChanged(provider: String?, status: Int, extras: android.os.Bundle?) {}
    }

    private val hasilPindai = object : ScanCallback() {
        override fun onScanResult(callbackType: Int, result: ScanResult) {
            val isi = result.scanRecord?.getManufacturerSpecificData(PABRIKAN) ?: return
            Kabar.uraikan(isi)?.let {
                terimaKabar(it)
                return
            }
            val data = Sinyal.uraikan(isi) ?: return
            val kini = SystemClock.elapsedRealtime()
            val baru = Keadaan.penerus.terima(data, result.rssi, kini)
            // Warga digetarkan bila ada tim pencari di dekatnya.
            if (baru && Keadaan.peran == Peran.WARGA && data.status == Status.TIM && kini - getarTerakhirMs > 30_000) {
                getarTerakhirMs = kini
                getar()
            }
            // SOS dari HP lain (langsung atau diteruskan): beri tahu sekali per pengirim.
            if (baru && data.status == Status.BUTUH_BANTUAN && sosDiberitahu.add(data.id)) {
                getar()
                beritahuSos(data)
            }
        }

        override fun onScanFailed(errorCode: Int) {
            pemindai = null
            Keadaan.masalah = "HP ini gagal mendengarkan Bluetooth (kode $errorCode). Matikan lalu nyalakan Bluetooth."
        }
    }

    private val detak = object : Runnable {
        override fun run() {
            jalankan()
            jam.postDelayed(this, SELANG_MS)
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == BERHENTI || Keadaan.peran == Peran.MATI) {
            stopSelf()
            return START_NOT_STICKY
        }
        tampilkanPemberitahuan()
        if (Keadaan.peran != Peran.SIAGA) mulaiLokasi()
        jam.removeCallbacks(detak)
        jam.post(detak)
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        jam.removeCallbacks(detak)
        hentikanPancar()
        runCatching { pemindai?.stopScan(hasilPindai) }
        pemindai = null
        getSystemService(LocationManager::class.java).removeUpdates(pendengarLokasi)
        Keadaan.penerus.kosongkan()
        Keadaan.peran = Peran.MATI
        Keadaan.lokasi = null
        Keadaan.masalah = null
        super.onDestroy()
    }

    private fun tampilkanPemberitahuan() {
        val pengelola = getSystemService(NotificationManager::class.java)
        pengelola.createNotificationChannel(NotificationChannel("sinyal", "Sinyal pencarian", NotificationManager.IMPORTANCE_LOW))
        val buka = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val judul = when (Keadaan.peran) {
            Peran.TIM -> "Mencari warga di sekitar"
            Peran.SIAGA -> "Siaga: mendengarkan kabar di sekitar"
            else -> "Sinyal kamu sedang dipancarkan"
        }
        val pesan = Notification.Builder(this, "sinyal")
            .setSmallIcon(R.drawable.ikon)
            .setContentTitle(judul)
            .setContentText("Ketuk untuk membuka atau mematikan")
            .setContentIntent(buka)
            .setOngoing(true)
            .build()
        if (Build.VERSION.SDK_INT >= 29) {
            var jenis = ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
            if (Build.VERSION.SDK_INT >= 31) jenis = jenis or ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE
            startForeground(1, pesan, jenis)
        } else {
            startForeground(1, pesan)
        }
    }

    private fun mulaiLokasi() {
        val pengelola = getSystemService(LocationManager::class.java)
        for (sumber in listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)) {
            if (sumber !in pengelola.allProviders) continue
            runCatching {
                pengelola.getLastKnownLocation(sumber)?.let {
                    if (SystemClock.elapsedRealtimeNanos() - it.elapsedRealtimeNanos < 120_000_000_000L) pakaiLokasi(it)
                }
                pengelola.requestLocationUpdates(sumber, 3_000L, 0f, pendengarLokasi, Looper.getMainLooper())
            }
        }
    }

    /** Lokasi baru dipakai bila lebih teliti, atau yang lama sudah lebih dari 20 detik. */
    private fun pakaiLokasi(baru: Location) {
        val lama = Keadaan.lokasi
        val usang = lama == null || baru.elapsedRealtimeNanos - lama.elapsedRealtimeNanos > 20_000_000_000L
        if (usang || baru.accuracy <= lama!!.accuracy) Keadaan.lokasi = baru
    }

    private fun jalankan() {
        val kini = SystemClock.elapsedRealtime()
        if (Keadaan.status == Status.SUDAH_SAMPAI && kini - Keadaan.sampaiSejakMs > PAMIT_MS) {
            stopSelf()
            return
        }
        val adapter = getSystemService(BluetoothManager::class.java).adapter
        if (adapter == null || !adapter.isEnabled) {
            Keadaan.masalah = "Bluetooth mati. Nyalakan Bluetooth."
            pemindai = null
            panggilanPancar = null
            isiTerakhir = null
            return
        }
        if (!getSystemService(LocationManager::class.java).let { it.isProviderEnabled(LocationManager.GPS_PROVIDER) || it.isProviderEnabled(LocationManager.NETWORK_PROVIDER) }) {
            Keadaan.masalah = "Lokasi HP mati. Nyalakan Lokasi."
        } else if (Keadaan.masalah?.contains("mati") == true) {
            Keadaan.masalah = null
        }
        // Android menurunkan pemindaian yang terlalu lama, jadi dimulai ulang berkala.
        if (pemindai != null && kini - mulaiPindaiMs > PINDAI_ULANG_MS) {
            runCatching { pemindai?.stopScan(hasilPindai) }
            pemindai = null
        }
        if (pemindai == null) {
            val alat = adapter.bluetoothLeScanner ?: return
            val saring = ScanFilter.Builder()
                .setManufacturerData(PABRIKAN, byteArrayOf(Sinyal.PENANDA), byteArrayOf(0xFF.toByte()))
                .build()
            val saringKabar = ScanFilter.Builder()
                .setManufacturerData(PABRIKAN, byteArrayOf(Kabar.PENANDA), byteArrayOf(0xFF.toByte()))
                .build()
            val hemat = Keadaan.peran == Peran.SIAGA
            val atur = ScanSettings.Builder().setScanMode(if (hemat) ScanSettings.SCAN_MODE_BALANCED else ScanSettings.SCAN_MODE_LOW_LATENCY).build()
            alat.startScan(listOf(saring, saringKabar), atur, hasilPindai)
            pemindai = alat
            mulaiPindaiMs = kini
        }
        pancarkan(kini)
    }

    /** Satu slot iklan dipakai bergantian: sinyal sendiri, lalu sinyal orang lain yang diteruskan. */
    private fun pancarkan(kini: Long) {
        val alat = getSystemService(BluetoothManager::class.java).adapter.bluetoothLeAdvertiser
        if (alat == null) {
            Keadaan.masalah = "HP ini tidak bisa memancarkan Bluetooth. Masih bisa dipakai mendengarkan."
            return
        }
        pemancar = alat
        val lokasi = Keadaan.lokasi
        val sendiri = Data(
            status = if (Keadaan.peran == Peran.TIM) Status.TIM else Keadaan.status,
            loncatan = Sinyal.LONCATAN_AWAL,
            id = Keadaan.id,
            dusun = Keadaan.dusun,
            lat = lokasi?.latitude,
            lng = lokasi?.longitude,
            detik = System.currentTimeMillis() / 1000,
            akurasi = lokasi?.accuracy?.toInt() ?: 255,
        )
        val lain = Keadaan.penerus.diteruskan(kini)
        giliran++
        val kabar = Keadaan.kabar?.takeIf { it.loncatan >= 0 && Kabar.masihBerlaku(it, System.currentTimeMillis() / 1000) }
        val titipan = listOfNotNull(kabar?.let(Kabar::kodekan)) + lain.map(Sinyal::kodekan)
        // HP siaga tidak memancarkan dirinya; hanya meneruskan.
        val milikSendiri = if (Keadaan.peran == Peran.SIAGA) null else Sinyal.kodekan(sendiri)
        val isi = when {
            milikSendiri == null && titipan.isEmpty() -> {
                hentikanPancar()
                return
            }
            milikSendiri == null -> titipan[giliran % titipan.size]
            titipan.isEmpty() || giliran % 2 == 0 -> milikSendiri
            else -> titipan[(giliran / 2) % titipan.size]
        }
        if (isi.contentEquals(isiTerakhir) && panggilanPancar != null) return
        hentikanPancar()
        val panggilan = object : AdvertiseCallback() {
            override fun onStartFailure(errorCode: Int) {
                if (panggilanPancar === this) {
                    panggilanPancar = null
                    Keadaan.masalah = "Gagal memancarkan sinyal (kode $errorCode)."
                }
            }
        }
        val atur = AdvertiseSettings.Builder()
            .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
            .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH)
            .setConnectable(false)
            .setTimeout(0)
            .build()
        val data = AdvertiseData.Builder().setIncludeDeviceName(false).addManufacturerData(PABRIKAN, isi).build()
        panggilanPancar = panggilan
        isiTerakhir = isi
        alat.startAdvertising(atur, data, panggilan)
    }

    private fun hentikanPancar() {
        panggilanPancar?.let { lama -> runCatching { pemancar?.stopAdvertising(lama) } }
        panggilanPancar = null
        isiTerakhir = null
    }

    private fun beritahuSos(data: Data) {
        val pengelola = getSystemService(NotificationManager::class.java)
        pengelola.createNotificationChannel(NotificationChannel("sos", "SOS di sekitar", NotificationManager.IMPORTANCE_HIGH))
        val saya = Keadaan.lokasi
        val lat = data.lat
        val lng = data.lng
        val tempat = if (saya != null && lat != null && lng != null) {
            "${Jarak.teks(Jarak.meter(saya.latitude, saya.longitude, lat, lng))} ke ${Jarak.namaArah(Jarak.arah(saya.latitude, saya.longitude, lat, lng))}"
        } else {
            "posisinya belum diketahui"
        }
        val buka = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val pesan = Notification.Builder(this, "sos")
            .setSmallIcon(R.drawable.ikon)
            .setContentTitle("SOS: ada yang minta bantuan")
            .setContentText("${Keadaan.namaDusun(data.dusun)}, $tempat")
            .setContentIntent(buka)
            .setAutoCancel(true)
            .build()
        pengelola.notify(1_000 + data.id, pesan)
    }

    private fun terimaKabar(k: Kabar.Isi) {
        val teruskan = Kabar.terima(k, System.currentTimeMillis() / 1000, Keadaan.kabarDikenal) ?: return
        Keadaan.kabarDikenal.add(k.kode)
        Keadaan.kabar = teruskan
        Keadaan.kabarDariSekitar = true
        Alarm.bunyikan(this)
        val pengelola = getSystemService(NotificationManager::class.java)
        pengelola.createNotificationChannel(NotificationChannel("kabar", "Kabar dari HP di sekitar", NotificationManager.IMPORTANCE_HIGH))
        val buka = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val pesan = Notification.Builder(this, "kabar")
            .setSmallIcon(R.drawable.ikon)
            .setContentTitle((if (k.latihan) "LATIHAN · " else "") + "Ada peringatan dari HP di sekitar")
            .setContentText("Belum terverifikasi. Cek kabar resmi dan ikuti petugas.")
            .setStyle(Notification.BigTextStyle().bigText("Belum terverifikasi. Cek kabar resmi: buka aplikasi saat ada sinyal, dengarkan pengeras suara, atau tanya petugas."))
            .setContentIntent(buka)
            .setAutoCancel(true)
            .build()
        pengelola.notify(2, pesan)
    }

    private fun getar() {
        @Suppress("DEPRECATION")
        val alat = getSystemService(Vibrator::class.java)
        alat?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 400, 200, 400), -1))
    }
}
