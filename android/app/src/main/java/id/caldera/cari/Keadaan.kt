package id.caldera.cari

import android.location.Location

/** SIAGA: hanya mendengarkan dan meneruskan; lokasi HP ini tidak dipancarkan. */
enum class Peran { MATI, WARGA, TIM, SIAGA }

/** Keadaan bersama layar dan layanan. Hanya di memori: hilang saat aplikasi dimatikan. */
object Keadaan {
    var peran = Peran.MATI
    var status = Status.BELUM_SAMPAI
    var id = 0
    var dusun = 0
    var lokasi: Location? = null
    var masalah: String? = null
    var sampaiSejakMs = 0L
    /** Tanda kabar yang sedang diteruskan; null bila tidak ada. */
    var kabar: Kabar.Isi? = null
    /** true bila [kabar] datang dari HP lain, bukan dari situs. */
    var kabarDariSekitar = false
    val kabarDikenal = HashSet<Int>()
    val penerus = Penerus { id }

    val DUSUN = listOf(
        "Tidak tahu dusun", "Cempaka", "Kenanga", "Melati", "Teratai", "Anggrek", "Flamboyan",
        "Dahlia", "Seruni", "Kamboja", "Tanjung", "Soka", "Wijaya Kusuma",
    )

    fun namaDusun(nomor: Int) = if (nomor in 1 until DUSUN.size) "Dusun ${DUSUN[nomor]}" else "Dusun tidak diketahui"
}
