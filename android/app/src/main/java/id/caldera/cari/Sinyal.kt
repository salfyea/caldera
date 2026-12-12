package id.caldera.cari

import java.nio.ByteBuffer
import kotlin.math.roundToInt

/** Status pemancar. TIM = HP tim pencari, supaya warga tahu ada yang mencari di dekatnya. */
enum class Status(val kode: Int) {
    BELUM_SAMPAI(0), BUTUH_BANTUAN(1), SUDAH_SAMPAI(2), TIM(3);

    companion object {
        fun dari(kode: Int) = entries.firstOrNull { it.kode == kode }
    }
}

/**
 * Isi satu sinyal. Tanpa nama, nomor HP, atau NIK: hanya ID acak, kode dusun, dan posisi.
 * lat/lng null berarti HP itu belum mendapat lokasi.
 */
data class Data(
    val status: Status,
    val loncatan: Int,
    val id: Int,
    val dusun: Int,
    val lat: Double?,
    val lng: Double?,
    val detik: Long,
    val akurasi: Int,
)

/**
 * Format 19 byte, supaya muat dalam satu iklan BLE biasa:
 * 0 penanda+versi, 1 status (bit 0-1) dan sisa loncatan (bit 4-7), 2-4 ID, 5 dusun,
 * 6-9 lintang x1e7, 10-13 bujur x1e7, 14-17 detik unix, 18 akurasi meter (255 = tidak diketahui).
 */
object Sinyal {
    const val PENANDA: Byte = 0xC1.toByte()
    const val PANJANG = 19
    const val LONCATAN_AWAL = 3

    fun kodekan(d: Data): ByteArray {
        val adaLokasi = d.lat != null && d.lng != null
        return ByteBuffer.allocate(PANJANG)
            .put(PENANDA)
            .put((d.status.kode or (d.loncatan.coerceIn(0, 15) shl 4)).toByte())
            .put((d.id shr 16).toByte()).put((d.id shr 8).toByte()).put(d.id.toByte())
            .put(d.dusun.toByte())
            .putInt(if (adaLokasi) (d.lat!! * 1e7).roundToInt() else 0)
            .putInt(if (adaLokasi) (d.lng!! * 1e7).roundToInt() else 0)
            .putInt(d.detik.toInt())
            .put((if (adaLokasi) d.akurasi.coerceIn(0, 254) else 255).toByte())
            .array()
    }

    /** null bila bukan sinyal CALDERA atau isinya tidak masuk akal. */
    fun uraikan(b: ByteArray): Data? {
        if (b.size < PANJANG || b[0] != PENANDA) return null
        val buf = ByteBuffer.wrap(b)
        buf.get()
        val bendera = buf.get().toInt() and 0xFF
        val status = Status.dari(bendera and 0x03) ?: return null
        val id = ((buf.get().toInt() and 0xFF) shl 16) or ((buf.get().toInt() and 0xFF) shl 8) or (buf.get().toInt() and 0xFF)
        val dusun = buf.get().toInt() and 0xFF
        val lat = buf.int / 1e7
        val lng = buf.int / 1e7
        val detik = buf.int.toLong() and 0xFFFFFFFFL
        val akurasi = buf.get().toInt() and 0xFF
        val adaLokasi = akurasi != 255 && lat in -90.0..90.0 && lng in -180.0..180.0
        return Data(status, bendera shr 4, id, dusun, if (adaLokasi) lat else null, if (adaLokasi) lng else null, detik, akurasi)
    }
}
