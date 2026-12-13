package id.caldera.cari

import java.nio.ByteBuffer
import java.util.zip.CRC32

/**
 * Teruskan kabar: tanda "ada kabar resmi" yang diteruskan antar-HP lewat Bluetooth.
 * Hanya tanda, tanpa teks: teks resmi tidak boleh dipotong. Siaran Bluetooth tidak bisa dibuktikan asli,
 * jadi penerima selalu diberi tahu bahwa ini belum terverifikasi.
 *
 * Format 11 byte: 0 penanda, 1 loncatan (bit 0-3) dan latihan (bit 4), 2-5 kode kabar, 6-9 detik unix, 10 cadangan.
 */
object Kabar {
    const val PENANDA: Byte = 0xC2.toByte()
    const val PANJANG = 11
    const val LONCATAN_AWAL = 5
    const val UMUR_DETIK = 2 * 60 * 60L

    data class Isi(val kode: Int, val detik: Long, val loncatan: Int, val latihan: Boolean)

    fun kode(idKejadian: String): Int = CRC32().run {
        update(idKejadian.toByteArray())
        value.toInt()
    }

    fun kodekan(k: Isi): ByteArray = ByteBuffer.allocate(PANJANG)
        .put(PENANDA)
        .put((k.loncatan.coerceIn(0, 15) or (if (k.latihan) 0x10 else 0)).toByte())
        .putInt(k.kode)
        .putInt(k.detik.toInt())
        .put(0)
        .array()

    fun uraikan(b: ByteArray): Isi? {
        if (b.size < PANJANG || b[0] != PENANDA) return null
        val buf = ByteBuffer.wrap(b)
        buf.get()
        val bendera = buf.get().toInt() and 0xFF
        val kode = buf.int
        val detik = buf.int.toLong() and 0xFFFFFFFFL
        return Isi(kode, detik, bendera and 0x0F, bendera and 0x10 != 0)
    }

    fun masihBerlaku(k: Isi, sekarangDetik: Long) = sekarangDetik - k.detik in -600..UMUR_DETIK

    /** Kabar baru dan masih segar menghasilkan isi untuk diteruskan (loncatan berkurang); selain itu null. */
    fun terima(k: Isi, sekarangDetik: Long, sudahDikenal: Set<Int>): Isi? =
        if (!masihBerlaku(k, sekarangDetik) || k.kode in sudahDikenal) null else k.copy(loncatan = k.loncatan - 1)
}
