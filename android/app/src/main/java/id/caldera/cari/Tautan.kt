package id.caldera.cari

import java.net.URI

/** Alamat situs warga dan pembacaan tautan. */
object Tautan {
    const val SITUS = "caldera-tau.vercel.app"
    const val ALAMAT = "https://$SITUS"

    /** null bila bukan tautan warga; 0 bila dusunnya tidak disebut atau tidak dikenal. */
    fun dusun(skema: String?, tujuan: String?, nomor: String?): Int? {
        if (skema != "calderacari" || tujuan != "warga") return null
        return nomor?.toIntOrNull()?.takeIf { it in 1..12 } ?: 0
    }

    /** Hanya halaman https dari situs CALDERA yang boleh tampil di dalam aplikasi. */
    fun milikKita(alamat: String): Boolean {
        val u = runCatching { URI(alamat) }.getOrNull() ?: return false
        return u.scheme == "https" && u.host == SITUS
    }

    /** Nomor dusun dari .../w/DSN07; null bila bukan halaman dusun. */
    fun dusunHalaman(alamat: String): Int? {
        if (!milikKita(alamat)) return null
        val kode = Regex("^/w/DSN(\\d{2})$").find(URI(alamat).path ?: "") ?: return null
        return kode.groupValues[1].toInt().takeIf { it in 1..12 }
    }

    /** Halaman tugas petugas: tautan kepala dusun, dasbor desa, atau catat bantuan. */
    fun halamanTugas(alamat: String): Boolean {
        if (!milikKita(alamat)) return false
        val jalur = URI(alamat).path ?: return false
        return jalur.startsWith("/k/") || jalur == "/desa" || jalur.startsWith("/relawan/")
    }

    /** Tautan CALDERA di dalam teks tempelan, misalnya pesan WhatsApp. */
    fun cariTautan(teks: String): String? =
        Regex("https://" + Regex.escape(SITUS) + "/\\S+").find(teks)?.value?.takeIf(::milikKita)

    const val MASUK_PETUGAS = "$ALAMAT/login"

    fun halamanDusun(nomor: Int) = "$ALAMAT/w/DSN%02d".format(nomor)
}
