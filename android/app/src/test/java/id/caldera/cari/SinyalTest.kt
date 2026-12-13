package id.caldera.cari

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SinyalTest {
    private val contoh = Data(Status.BUTUH_BANTUAN, 3, 0xABCDEF, 7, -8.2077525, 113.0444404, 1_797_100_000, 12)

    @Test
    fun kodekanLaluUraikanSama() {
        val b = Sinyal.kodekan(contoh)
        assertEquals(19, b.size)
        val d = Sinyal.uraikan(b)!!
        assertEquals(contoh.status, d.status)
        assertEquals(3, d.loncatan)
        assertEquals(0xABCDEF, d.id)
        assertEquals(7, d.dusun)
        assertEquals(-8.2077525, d.lat!!, 1e-6)
        assertEquals(113.0444404, d.lng!!, 1e-6)
        assertEquals(contoh.detik, d.detik)
    }

    @Test
    fun tanpaLokasiDanSampahDitolak() {
        val d = Sinyal.uraikan(Sinyal.kodekan(contoh.copy(lat = null, lng = null)))!!
        assertNull(d.lat)
        assertNull(Sinyal.uraikan(ByteArray(19)))
        assertNull(Sinyal.uraikan(ByteArray(5)))
    }

    @Test
    fun jarakDanArah() {
        assertEquals(111.0, Jarak.meter(0.0, 0.0, 0.001, 0.0), 1.0)
        assertEquals("utara", Jarak.namaArah(Jarak.arah(0.0, 0.0, 0.001, 0.0)))
        assertEquals("timur", Jarak.namaArah(Jarak.arah(0.0, 0.0, 0.0, 0.001)))
        assertEquals("utara", Jarak.namaArah(350.0))
    }

    @Test
    fun penerusMengurangiLoncatanDanMenolakGema() {
        val p = Penerus { 1 }
        assertTrue(p.terima(contoh, -60, 1_000))
        assertFalse(p.terima(contoh.copy(loncatan = 2), -40, 2_000))
        assertEquals(2, p.diteruskan(2_000).single().loncatan)
        assertFalse(p.terima(contoh.copy(id = 1), -40, 2_000))
    }

    @Test
    fun sinyalHabisLoncatanDanKedaluwarsa() {
        val p = Penerus { 1 }
        p.terima(contoh.copy(loncatan = 0), -60, 0)
        assertTrue(p.diteruskan(0).isEmpty())
        assertEquals(1, p.semua(0).size)
        assertTrue(p.semua(Penerus.KEDALUWARSA_MS + 1).isEmpty())
    }

    @Test
    fun statusLamaTidakDiteruskanLagi() {
        val p = Penerus { 1 }
        p.terima(contoh, -60, 0)
        assertEquals(1, p.diteruskan(Penerus.SEGAR_TERUSKAN_MS).size)
        assertTrue(p.diteruskan(Penerus.SEGAR_TERUSKAN_MS + 1).isEmpty())
    }

    @Test
    fun arahKompasTidakLoncatDiUtara() {
        val h = Jarak.ratakanArah(350.0, 10.0)
        assertTrue(h > 350.0 || h < 10.0)
    }
}
