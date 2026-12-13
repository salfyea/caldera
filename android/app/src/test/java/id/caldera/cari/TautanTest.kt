package id.caldera.cari

import org.junit.Assert.*
import org.junit.Test

class TautanTest {
    @Test
    fun tautanWargaMembawaNomorDusun() {
        assertEquals(2, Tautan.dusun("calderacari", "warga", "2"))
        assertEquals(0, Tautan.dusun("calderacari", "warga", "99"))
        assertEquals(0, Tautan.dusun("calderacari", "warga", null))
    }

    @Test
    fun tautanLainDiabaikan() {
        assertNull(Tautan.dusun("calderacari", "tim", null))
        assertNull(Tautan.dusun("https", "warga", "1"))
    }

    @Test
    fun hanyaSitusSendiriYangDibukaDiAplikasi() {
        assertTrue(Tautan.milikKita("https://caldera-tau.vercel.app/w/DSN01"))
        assertFalse(Tautan.milikKita("http://caldera-tau.vercel.app/w/DSN01"))
        assertFalse(Tautan.milikKita("https://caldera-tau.vercel.app.contoh.id/w/DSN01"))
        assertFalse(Tautan.milikKita("tel:112"))
    }

    @Test
    fun dusunDibacaDariAlamatHalaman() {
        assertEquals(7, Tautan.dusunHalaman("https://caldera-tau.vercel.app/w/DSN07?k=abc"))
        assertNull(Tautan.dusunHalaman("https://caldera-tau.vercel.app/siaga"))
        assertEquals("https://caldera-tau.vercel.app/w/DSN03", Tautan.halamanDusun(3))
    }

    @Test
    fun tautanPetugasDikenali() {
        assertTrue(Tautan.halamanTugas("https://caldera-tau.vercel.app/k/abc123"))
        assertTrue(Tautan.halamanTugas("https://caldera-tau.vercel.app/desa"))
        assertFalse(Tautan.halamanTugas("https://caldera-tau.vercel.app/w/DSN01"))
        assertEquals("https://caldera-tau.vercel.app/k/abc123", Tautan.cariTautan("Tautan tugas: https://caldera-tau.vercel.app/k/abc123 (rahasia)"))
        assertNull(Tautan.cariTautan("https://contoh.id/k/abc123"))
    }
}
