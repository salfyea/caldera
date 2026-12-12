package id.caldera.cari

/** Satu HP warga yang terdengar, dengan waktu terakhir ada kabar BARU darinya. */
data class Temuan(val data: Data, val diperbaruiMs: Long, val rssi: Int?)

/** Daftar sinyal yang didengar, sekaligus aturan penerusan antar-HP. Tidak disimpan ke mana pun. */
class Penerus(private val idSendiri: () -> Int) {
    companion object {
        const val KEDALUWARSA_MS = 5 * 60_000L
        /** Hanya kabar yang masih segar diteruskan, supaya status lama tidak "hidup lagi". */
        const val SEGAR_TERUSKAN_MS = 15_000L
        const val MAKS_DITERUSKAN = 4
    }

    private val peta = LinkedHashMap<Int, Temuan>()

    /** true bila sinyal ini membawa kabar baru. Gema salinan lama tidak memperpanjang umurnya. */
    fun terima(d: Data, rssi: Int, sekarang: Long): Boolean {
        if (d.id == idSendiri()) return false
        val langsung = d.loncatan >= Sinyal.LONCATAN_AWAL
        val lama = peta[d.id]
        if (lama != null) {
            if (d.detik < lama.data.detik) return false
            if (d.detik == lama.data.detik && d.loncatan <= lama.data.loncatan) return false
        }
        val waktu = if (lama != null && d.detik == lama.data.detik) lama.diperbaruiMs else sekarang
        peta[d.id] = Temuan(d, waktu, if (langsung) rssi else null)
        return true
    }

    fun semua(sekarang: Long): List<Temuan> {
        peta.values.removeAll { sekarang - it.diperbaruiMs > KEDALUWARSA_MS }
        return peta.values.toList()
    }

    /** Sinyal orang lain yang dipancarkan ulang: sisa loncatan dikurangi satu, yang butuh bantuan didahulukan. */
    fun diteruskan(sekarang: Long): List<Data> = semua(sekarang)
        .filter { it.data.loncatan > 0 && sekarang - it.diperbaruiMs <= SEGAR_TERUSKAN_MS }
        .sortedWith(compareByDescending<Temuan> { it.data.status == Status.BUTUH_BANTUAN }.thenByDescending { it.diperbaruiMs })
        .take(MAKS_DITERUSKAN)
        .map { it.data.copy(loncatan = it.data.loncatan - 1) }

    fun kosongkan() = peta.clear()
}
