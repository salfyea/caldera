package id.caldera.cari

import android.location.Location

enum class Peran { MATI, WARGA, TIM }

/** Keadaan bersama layar dan layanan. Hanya di memori: hilang saat aplikasi dimatikan. */
object Keadaan {
    var peran = Peran.MATI
    var status = Status.BELUM_SAMPAI
    var id = 0
    var dusun = 0
    var lokasi: Location? = null
    var masalah: String? = null
    var sampaiSejakMs = 0L
    val penerus = Penerus { id }

    val DUSUN = listOf(
        "Tidak tahu dusun", "Cempaka", "Kenanga", "Melati", "Teratai", "Anggrek", "Flamboyan",
        "Dahlia", "Seruni", "Kamboja", "Tanjung", "Soka", "Wijaya Kusuma",
    )

    fun namaDusun(nomor: Int) = if (nomor in 1 until DUSUN.size) "Dusun ${DUSUN[nomor]}" else "Dusun tidak diketahui"
}
