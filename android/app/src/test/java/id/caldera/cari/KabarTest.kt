package id.caldera.cari

import org.junit.Assert.*
import org.junit.Test

class KabarTest {
    private val kabar = Kabar.Isi(Kabar.kode("kejadian-contoh"), 1_800_000_000L, 5, true)

    @Test
    fun bolakBalikTanpaBerubah() {
        assertEquals(kabar, Kabar.uraikan(Kabar.kodekan(kabar)))
        assertNull(Kabar.uraikan(ByteArray(Kabar.PANJANG)))
        assertNull(Sinyal.uraikan(Kabar.kodekan(kabar)))
    }

    @Test
    fun diteruskanSekaliDanBerkurang() {
        assertEquals(4, Kabar.terima(kabar, kabar.detik + 60, emptySet())!!.loncatan)
        assertNull(Kabar.terima(kabar, kabar.detik + 60, setOf(kabar.kode)))
    }

    @Test
    fun kabarLamaDiabaikan() {
        assertNull(Kabar.terima(kabar, kabar.detik + Kabar.UMUR_DETIK + 1, emptySet()))
    }
}
