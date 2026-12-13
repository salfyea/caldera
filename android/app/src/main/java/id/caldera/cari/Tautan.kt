package id.caldera.cari

/** Membaca tautan calderacari://warga?dusun=N yang dikirim web CALDERA. */
object Tautan {
    /** null bila bukan tautan warga; 0 bila dusunnya tidak disebut atau tidak dikenal. */
    fun dusun(skema: String?, tujuan: String?, nomor: String?): Int? {
        if (skema != "calderacari" || tujuan != "warga") return null
        return nomor?.toIntOrNull()?.takeIf { it in 1..12 } ?: 0
    }
}
