package id.caldera.cari

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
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
}
