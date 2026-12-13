package id.caldera.cari

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.bluetooth.BluetoothAdapter
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.webkit.CookieManager
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Spinner
import android.widget.TextView
import java.security.SecureRandom

class MainActivity : Activity(), SensorEventListener {
    private val jam = Handler(Looper.getMainLooper())
    private var segarkan: () -> Unit = {}
    private var setelahIzin: () -> Unit = {}
    private var radar: RadarView? = null
    private var hadap = 0.0
    private var layarAktif = ""
    private var tab = "kabar"
    private lateinit var web: LayarWeb
    private lateinit var isiWeb: FrameLayout
    private lateinit var isiRadar: FrameLayout
    private lateinit var putus: View
    private val menu = mutableMapOf<String, LinearLayout>()
    private val simpanan by lazy { getSharedPreferences("caldera", MODE_PRIVATE) }
    private lateinit var bawah: LinearLayout
    private val petugas get() = simpanan.getString("peran", null) == "petugas"

    private val detak = object : Runnable {
        override fun run() {
            // Layanan bisa berhenti sendiri (sesudah "sudah sampai"), jadi layar ikut kembali.
            if (Keadaan.peran == Peran.MATI && (layarAktif == "warga" || layarAktif == "tim" || layarAktif == "siaga")) beranda()
            segarkan()
            jam.postDelayed(this, 1_000)
        }
    }

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        susunRangka()
        val dusun = simpanan.getInt("dusun", 0)
        Keadaan.dusun = dusun
        when {
            petugas -> muatTugas()
            dusun == 0 -> pilihPeran(wajib = true)
            else -> web.tampilan.loadUrl(Tautan.halamanDusun(dusun))
        }
        bukaLayarAwal(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        bukaLayarAwal(intent)
    }

    /** Tautan dari web hanya memilih layar dan dusun. Sinyal tetap baru menyala kalau tombolnya ditekan. */
    private fun bukaLayarAwal(dari: Intent?) {
        when (Keadaan.peran) {
            Peran.WARGA -> {
                layarWarga()
                pilihTab("radar")
            }
            Peran.TIM -> {
                layarTim()
                pilihTab("radar")
            }
            Peran.SIAGA -> {
                layarSiaga()
                pilihTab("radar")
            }
            Peran.MATI -> {
                val uri = dari?.data?.takeIf { it.isHierarchical }
                val dusun = uri?.let { Tautan.dusun(it.scheme, it.host, it.getQueryParameter("dusun")) }
                if (dusun == null) {
                    beranda()
                    // Tautan untuk tim pencari tidak membawa dusun; tetap buka Radar.
                    if (uri?.scheme == "calderacari") pilihTab("radar")
                } else {
                    if (dusun > 0) Keadaan.dusun = dusun
                    layarSiap()
                    pilihTab("radar")
                }
            }
        }
    }

    // ---------- menu bawah ----------

    private fun susunRangka() {
        val akar = FrameLayout(this).apply {
            fitsSystemWindows = true
            setBackgroundColor(Color.parseColor("#FBF6EE"))
        }
        isiWeb = FrameLayout(this)
        isiRadar = FrameLayout(this)
        web = LayarWeb(
            this,
            tabAktif = { tab },
            alamatDibuka = ::ingatAlamat,
            bukaRadar = { pilihTab("radar") },
            adaKabar = ::tawarkanSinyal,
            terjebak = ::tawarkanBantuan,
            gantiDusun = { pilihDusun(wajib = false) },
            gagalMuat = { putus.visibility = View.VISIBLE },
        )
        isiWeb.addView(web.tampilan)
        putus = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(24), dp(24), dp(24), dp(24))
            setBackgroundColor(Color.parseColor("#FBF6EE"))
            visibility = View.GONE
            addView(teks("Belum bisa memuat kabar", 22f, tebal = true))
            addView(teks("Buka sekali saat ada sinyal supaya tersimpan di HP. Radar Bluetooth tetap bisa dipakai sekarang."))
            addView(tombol("Coba lagi", utama = true) {
                putus.visibility = View.GONE
                web.tampilan.reload()
            })
        }
        isiWeb.addView(putus)
        akar.addView(isiWeb)
        akar.addView(isiRadar)

        bawah = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dp(6), dp(6), dp(6), dp(6))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#2B1D14"))
                cornerRadius = dp(36).toFloat()
            }
            elevation = dp(8).toFloat()
            isClickable = true
        }
        akar.addView(bawah, FrameLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.BOTTOM).apply {
            setMargins(dp(12), 0, dp(12), dp(12))
        })
        // Ikuti tinggi menu sebenarnya, termasuk saat ukuran huruf diperbesar.
        bawah.addOnLayoutChangeListener { _, _, atas, _, akhir, _, _, _, _ ->
            val ruang = akhir - atas + dp(24)
            isiWeb.setPadding(0, 0, 0, ruang)
            isiRadar.getChildAt(0)?.setPadding(0, 0, 0, ruang)
        }
        setContentView(akar)
        susunMenu()
    }

    /** Warga: empat menu. Petugas: halaman tugas dan radar. */
    private fun susunMenu() {
        bawah.removeAllViews()
        menu.clear()
        val lebarMaks = if (petugas) 280 else 440
        val tepi = dp(maxOf(12, (resources.configuration.screenWidthDp - lebarMaks) / 2))
        val letak = bawah.layoutParams as FrameLayout.LayoutParams
        letak.setMargins(tepi, 0, tepi, dp(12))
        bawah.layoutParams = letak
        val daftar = if (petugas) {
            listOf(Triple("kabar", "Tugas", R.drawable.nav_kabar), Triple("radar", "Radar", R.drawable.nav_radar))
        } else {
            listOf(
                Triple("kabar", "Kabar", R.drawable.nav_kabar),
                Triple("evakuasi", "Evakuasi", R.drawable.nav_evakuasi),
                Triple("tolong", "Tolong", R.drawable.nav_tolong),
                Triple("radar", "Radar", R.drawable.nav_radar),
            )
        }
        for ((kunci, label, ikon) in daftar) {
            val butir = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER
                minimumHeight = dp(56)
                setPadding(0, dp(4), 0, dp(4))
                contentDescription = label
                isClickable = true
                isFocusable = true
                setOnClickListener { pilihTab(kunci) }
                addView(ImageView(this@MainActivity).apply { setImageResource(ikon) }, LinearLayout.LayoutParams(dp(24), dp(24)))
                addView(TextView(this@MainActivity).apply {
                    text = label
                    textSize = 16f
                    gravity = Gravity.CENTER
                    setTypeface(typeface, android.graphics.Typeface.BOLD)
                })
            }
            menu[kunci] = butir
            val bobot = if (kunci == "evakuasi") 1.2f else 1f
            bawah.addView(butir, LinearLayout.LayoutParams(0, MATCH_PARENT, bobot))
        }
        pilihTab(if (tab in menu) tab else "kabar")
    }

    // ---------- peran ----------

    private fun pilihPeran(wajib: Boolean) {
        AlertDialog.Builder(this)
            .setTitle("Kamu siapa?")
            .setItems(arrayOf("Saya warga", "Saya petugas (kepala dusun, relawan, desa)")) { _, i ->
                if (i == 0) {
                    simpanan.edit().putString("peran", "warga").apply()
                    susunMenu()
                    pilihDusun(wajib = true)
                } else {
                    simpanan.edit().putString("peran", "petugas").apply()
                    susunMenu()
                    muatTugas()
                    pilihTab("kabar")
                }
                if (Keadaan.peran == Peran.MATI) beranda()
            }
            .setCancelable(!wajib)
            .show()
    }

    private fun muatTugas() {
        putus.visibility = View.GONE
        web.tampilan.loadUrl(simpanan.getString("tugas", null) ?: Tautan.MASUK_PETUGAS)
    }

    private fun ingatAlamat(alamat: String) {
        val dusun = Tautan.dusunHalaman(alamat)
        if (dusun != null && !petugas) {
            Keadaan.dusun = dusun
            simpanan.edit().putInt("dusun", dusun).apply()
        }
        if (petugas && Tautan.halamanTugas(alamat)) simpanan.edit().putString("tugas", alamat).apply()
    }

    /** Kepala dusun menerima tautan lewat pesan; ditempel di sini supaya terbuka di dalam aplikasi. */
    private fun tempelTautan() {
        val papan = getSystemService(ClipboardManager::class.java).primaryClip
        val isian = EditText(this).apply {
            hint = "https://caldera-tau.vercel.app/k/..."
            setText(papan?.getItemAt(0)?.coerceToText(this@MainActivity)?.toString()?.let(Tautan::cariTautan) ?: "")
        }
        AlertDialog.Builder(this)
            .setTitle("Tempel tautan tugas")
            .setView(isian)
            .setPositiveButton("Buka") { _, _ ->
                val tautan = Tautan.cariTautan(isian.text.toString())
                if (tautan == null) {
                    AlertDialog.Builder(this).setMessage("Itu bukan tautan CALDERA.").setPositiveButton("Mengerti", null).show()
                } else {
                    simpanan.edit().putString("tugas", tautan).apply()
                    muatTugas()
                    pilihTab("kabar")
                }
            }
            .setNegativeButton("Batal", null)
            .show()
    }

    @Deprecated("Cukup untuk memilih berkas CSV")
    override fun onActivityResult(kodeMinta: Int, kodeHasil: Int, data: Intent?) {
        @Suppress("DEPRECATION")
        super.onActivityResult(kodeMinta, kodeHasil, data)
        if (kodeMinta == LayarWeb.PILIH_BERKAS) web.berkasDipilih(kodeHasil, data)
    }

    private fun pilihTab(kunci: String) {
        tab = kunci
        val radarDibuka = kunci == "radar"
        isiRadar.visibility = if (radarDibuka) View.VISIBLE else View.GONE
        isiWeb.visibility = if (radarDibuka) View.GONE else View.VISIBLE
        if (!radarDibuka) web.pakaiTab()
        for ((k, butir) in menu) {
            val aktif = k == kunci
            butir.isSelected = aktif
            val warna = Color.parseColor(if (aktif) "#2B1D14" else "#E9D9C0")
            butir.background = if (aktif) GradientDrawable().apply {
                setColor(Color.parseColor("#F1E2C8"))
                cornerRadius = dp(28).toFloat()
            } else null
            (butir.getChildAt(0) as ImageView).setColorFilter(warna)
            (butir.getChildAt(1) as TextView).setTextColor(warna)
        }
    }

    private fun pilihDusun(wajib: Boolean) {
        AlertDialog.Builder(this)
            .setTitle("Kamu dari dusun mana?")
            .setItems(Keadaan.DUSUN.drop(1).map { "Dusun $it" }.toTypedArray()) { _, i ->
                val nomor = i + 1
                Keadaan.dusun = nomor
                simpanan.edit().putInt("dusun", nomor).apply()
                putus.visibility = View.GONE
                web.tampilan.loadUrl(Tautan.halamanDusun(nomor))
                if (tab == "radar" && Keadaan.peran == Peran.MATI) beranda()
            }
            .setCancelable(!wajib)
            .show()
    }

    /**
     * Kabar resmi dari situs: HP bergetar sekali per kabar, menyimpan tandanya untuk diteruskan,
     * lalu mengajak menyalakan Bluetooth. Tidak pernah menyala tanpa ditekan.
     */
    private fun tawarkanSinyal(kejadian: String, latihan: Boolean) {
        val kode = Kabar.kode(kejadian)
        val kini = System.currentTimeMillis() / 1000
        val baru = simpanan.getString("kabar", null) != kejadian
        val pertama = if (baru) kini else simpanan.getLong("kabarDetik", kini)
        if (baru) simpanan.edit().putString("kabar", kejadian).putLong("kabarDetik", pertama).apply()
        Keadaan.kabarDikenal.add(kode)
        Keadaan.kabar = Kabar.Isi(kode, pertama, Kabar.LONCATAN_AWAL, latihan)
        Keadaan.kabarDariSekitar = false
        if (!baru) return
        Alarm.bunyikan(this)
        if (Keadaan.peran != Peran.MATI) return
        AlertDialog.Builder(this)
            .setTitle((if (latihan) "LATIHAN · " else "") + "Ada kabar resmi untuk dusunmu")
            .setMessage("Nyalakan Bluetooth supaya HP di sekitar yang tidak dapat sinyal ikut diperingatkan. \"Sinyal saya\" juga memancarkan lokasimu supaya bisa dicari bila terjebak.")
            .setPositiveButton("Sinyal saya") { _, _ -> nyalakanSinyal(Status.BELUM_SAMPAI) }
            .setNeutralButton("Teruskan saja") { _, _ -> nyalakanSiaga() }
            .setNegativeButton("Nanti", null)
            .show()
    }

    private fun nyalakanSiaga() = minta {
        mulai(Peran.SIAGA)
        layarSiaga()
        pilihTab("radar")
    }

    private fun layarSiaga() {
        val isi = layar("siaga")
        isi.addView(teks("Mode siaga", 26f, tebal = true))
        isi.addView(teks("HP ini mendengarkan peringatan dan SOS dari sekitar, lalu meneruskannya. Lokasimu tidak dipancarkan."))
        val keadaan = teks("", tebal = true)
        val masalah = teks("", tebal = true)
        isi.addView(keadaan)
        isi.addView(masalah)
        isi.addView(tombol("SOS: saya terjebak", utama = true) { nyalakanSinyal(Status.BUTUH_BANTUAN) })
        isi.addView(tombol("Matikan") { matikan() })
        segarkan = {
            val k = Keadaan.kabar?.takeIf { Kabar.masihBerlaku(it, System.currentTimeMillis() / 1000) }
            keadaan.text = when {
                k == null -> "Belum ada peringatan."
                Keadaan.kabarDariSekitar -> "Ada peringatan dari HP di sekitar. Belum terverifikasi: cek kabar resmi dan ikuti petugas."
                else -> "Sedang meneruskan tanda kabar resmi ke HP di sekitar."
            }
            tampilMasalah(masalah)
        }
        segarkan()
    }

    private fun tawarkanBantuan() {
        if (Keadaan.peran == Peran.WARGA) {
            Keadaan.status = Status.BUTUH_BANTUAN
            pilihTab("radar")
            segarkan()
            return
        }
        AlertDialog.Builder(this)
            .setMessage("Nyalakan sinyal Bluetooth supaya tim di dekatmu bisa menemukanmu, walau tanpa sinyal seluler? Lokasi HP ini akan bisa dibaca HP di sekitar.")
            .setPositiveButton("Nyalakan sinyal") { _, _ -> nyalakanSinyal(Status.BUTUH_BANTUAN) }
            .setNegativeButton("Tidak", null)
            .show()
    }

    private fun nyalakanSinyal(status: Status) = minta {
        mulai(Peran.WARGA, status)
        layarWarga()
        pilihTab("radar")
    }

    @Deprecated("Cukup untuk mundur di halaman web")
    override fun onBackPressed() {
        if (tab == "radar") {
            pilihTab("kabar")
        } else if (web.tampilan.canGoBack()) {
            web.tampilan.goBack()
        } else {
            @Suppress("DEPRECATION")
            super.onBackPressed()
        }
    }

    override fun onResume() {
        super.onResume()
        val sensor = getSystemService(SensorManager::class.java)
        sensor.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)?.let { sensor.registerListener(this, it, SensorManager.SENSOR_DELAY_UI) }
        jam.post(detak)
    }

    override fun onPause() {
        getSystemService(SensorManager::class.java).unregisterListener(this)
        jam.removeCallbacks(detak)
        CookieManager.getInstance().flush()
        super.onPause()
    }

    override fun onSensorChanged(e: SensorEvent) {
        val matriks = FloatArray(9)
        val sudut = FloatArray(3)
        SensorManager.getRotationMatrixFromVector(matriks, e.values)
        SensorManager.getOrientation(matriks, sudut)
        hadap = Jarak.ratakanArah(hadap, Math.toDegrees(sudut[0].toDouble()))
        radar?.let {
            it.hadap = hadap
            it.invalidate()
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}

    // ---------- layar ----------

    private fun beranda() {
        val isi = layar("beranda")
        isi.addView(teks("Radar Bluetooth", 28f, tebal = true))
        isi.addView(teks("Saling menemukan walau tanpa sinyal seluler. Nyalakan bila kamu belum sampai pos atau terjebak."))
        if (!petugas) {
            isi.addView(tombol("SOS: saya terjebak", utama = true) { nyalakanSinyal(Status.BUTUH_BANTUAN) }.apply {
                textSize = 22f
                minHeight = dp(88)
                background = GradientDrawable(GradientDrawable.Orientation.TL_BR, intArrayOf(Color.parseColor("#A83A72"), Color.parseColor("#752052"))).apply { cornerRadius = dp(28).toFloat() }
            })
            isi.addView(teks("Sekali tekan, tanpa internet. HP di sekitar yang menyalakan radar akan diberi tahu dan meneruskannya. Lokasi HP ini ikut terpancar.", 14f, redup = true))
        }
        val pancar = tombol("Pancarkan sinyal saya") { layarSiap() }
        isi.addView(tombol("Mode siaga: dengarkan dan teruskan kabar") { nyalakanSiaga() })
        val cari = tombol("Cari orang di sekitar (radar)", utama = petugas) {
            minta {
                mulai(Peran.TIM)
                layarTim()
            }
        }
        for (v in if (petugas) listOf(cari, pancar) else listOf(pancar, cari)) isi.addView(v)
        if (petugas) {
            isi.addView(tombol("Tempel tautan tugas") { tempelTautan() })
            isi.addView(tombol("Halaman masuk petugas") {
                simpanan.edit().remove("tugas").apply()
                muatTugas()
                pilihTab("kabar")
            })
        }
        isi.addView(tombol("Ganti peran (warga atau petugas)") { pilihPeran(wajib = false) })
        isi.addView(teks("Prototipe. Jangkauannya hanya HP yang berdekatan dan memasang aplikasi ini. Bukan pengganti petugas, HT, atau kanal peringatan resmi.", 14f, redup = true))
    }

    private fun layarSiap() {
        val isi = layar("siap")
        isi.addView(teks("Nyalakan sinyal", 26f, tebal = true))
        isi.addView(teks("Lokasi HP ini akan dipancarkan lewat Bluetooth dan bisa dibaca HP di sekitarmu. Tidak ada nama atau nomor HP, dan tidak ada yang dikirim ke server."))
        isi.addView(teks("Kamu dari dusun mana?", tebal = true))
        val pilih = Spinner(this)
        pilih.adapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, Keadaan.DUSUN)
        pilih.setSelection(Keadaan.dusun)
        pilih.minimumHeight = dp(56)
        isi.addView(pilih)
        fun nyalakan(status: Status) = minta {
            Keadaan.dusun = pilih.selectedItemPosition
            mulai(Peran.WARGA, status)
            layarWarga()
        }
        isi.addView(tombol("Pancarkan: saya belum sampai", utama = true) { nyalakan(Status.BELUM_SAMPAI) })
        isi.addView(tombol("Saya butuh bantuan") { nyalakan(Status.BUTUH_BANTUAN) })
        isi.addView(tombol("Kembali") { beranda() })
    }

    private fun layarWarga() {
        val isi = layar("warga")
        val judul = teks("", 26f, tebal = true)
        val ket = teks("")
        val tim = teks("", tebal = true)
        val masalah = teks("", tebal = true)
        val bantuan = tombol("") {
            Keadaan.status = if (Keadaan.status == Status.BUTUH_BANTUAN) Status.BELUM_SAMPAI else Status.BUTUH_BANTUAN
            segarkan()
        }
        val sampai = tombol("Saya sudah sampai pos", utama = true) {
            AlertDialog.Builder(this)
                .setMessage("Sudah sampai di pos pengungsian? Sinyal akan dimatikan.")
                .setPositiveButton("Ya, sudah sampai") { _, _ ->
                    Keadaan.status = Status.SUDAH_SAMPAI
                    Keadaan.sampaiSejakMs = SystemClock.elapsedRealtime()
                }
                .setNegativeButton("Belum", null)
                .show()
        }
        val gambar = RadarView(this)
        radar = gambar
        val sekitar = teks("", 14f, redup = true)
        for (v in listOf(judul, ket, masalah, tim, gambar, sekitar, sampai, bantuan, tombol("Matikan sinyal") { matikan() })) isi.addView(v)
        segarkan = {
            val selesai = Keadaan.status == Status.SUDAH_SAMPAI
            judul.text = when (Keadaan.status) {
                Status.BUTUH_BANTUAN -> "Meminta bantuan"
                Status.SUDAH_SAMPAI -> "Terima kasih, sudah sampai"
                else -> "Sinyal dipancarkan"
            }
            val lokasi = Keadaan.lokasi
            ket.text = when {
                selesai -> "Tim diberi tahu sebentar, lalu sinyal mati sendiri."
                lokasi == null -> "Mencari lokasi. Berdirilah di tempat terbuka."
                else -> "Lokasi didapat (meleset sekitar ${lokasi.accuracy.toInt()} m). Biarkan aplikasi menyala, boleh dikantongi."
            }
            val dekat = temuan().filter { it.data.status == Status.TIM }
            tim.text = if (dekat.isEmpty()) "" else "Ada tim pencari di dekatmu${jarakKe(dekat.first())}. Bersuaralah atau bunyikan peluit."
            tim.setTextColor(Color.parseColor("#6D1A49"))
            tim.visibility = if (dekat.isEmpty()) View.GONE else View.VISIBLE
            tampilMasalah(masalah)
            val semua = temuan()
            gambar.lokasi = Keadaan.lokasi
            gambar.temuan = semua
            gambar.invalidate()
            sekitar.text = if (semua.isEmpty()) "Radar: belum ada HP lain di sekitar." else "Radar: ${semua.size} HP di sekitar. Titik putih tim pencari."
            bantuan.text = if (Keadaan.status == Status.BUTUH_BANTUAN) "Batalkan minta bantuan" else "Saya butuh bantuan"
            bantuan.visibility = if (selesai) View.GONE else View.VISIBLE
            sampai.visibility = if (selesai) View.GONE else View.VISIBLE
        }
        segarkan()
    }

    private fun layarTim() {
        val isi = layar("tim")
        val hitung = teks("", 22f, tebal = true)
        val masalah = teks("", tebal = true)
        val gambar = RadarView(this)
        radar = gambar
        val daftar = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        for (v in listOf(hitung, masalah, gambar, daftar, tombol("Berhenti mencari") { matikan() })) isi.addView(v)
        segarkan = {
            val urut = temuan().filter { it.data.status != Status.TIM }.sortedWith(
                compareBy<Temuan> { urutan(it.data.status) }.thenBy { meterKe(it) ?: Double.MAX_VALUE },
            )
            val belum = urut.count { it.data.status != Status.SUDAH_SAMPAI }
            val minta = urut.count { it.data.status == Status.BUTUH_BANTUAN }
            hitung.text = if (urut.isEmpty()) "Belum ada sinyal. Berjalanlah pelan." else "$belum belum sampai, $minta minta bantuan"
            tampilMasalah(masalah)
            gambar.lokasi = Keadaan.lokasi
            gambar.temuan = urut
            gambar.invalidate()
            daftar.removeAllViews()
            for (t in urut) daftar.addView(kartu(t))
        }
        segarkan()
    }

    private fun kartu(t: Temuan): View {
        val d = t.data
        val kotak = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(12), dp(16), dp(12))
            background = GradientDrawable(GradientDrawable.Orientation.TL_BR, intArrayOf(Color.parseColor("#FFFDF9"), Color.parseColor("#F1E6D5"))).apply {
                cornerRadius = dp(16).toFloat()
                setStroke(dp(3), RadarView.warna(d.status))
            }
            layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(10) }
        }
        val label = when (d.status) {
            Status.BUTUH_BANTUAN -> "! Butuh bantuan"
            Status.SUDAH_SAMPAI -> "✓✓ Sudah sampai pos"
            else -> "○ Belum sampai"
        }
        val umur = ((SystemClock.elapsedRealtime() - t.diperbaruiMs) / 1000).coerceAtLeast(0)
        val jalur = if (d.loncatan >= Sinyal.LONCATAN_AWAL) "terdengar langsung" else "lewat HP lain"
        kotak.addView(teks("$label · ${Keadaan.namaDusun(d.dusun)}", 18f, tebal = true, jarakAtas = 0))
        kotak.addView(teks("${posisi(t)}\nKabar ${umur} detik lalu, $jalur · ID %06X".format(d.id), 16f, redup = true, jarakAtas = 4))
        return kotak
    }

    private fun posisi(t: Temuan): String {
        val saya = Keadaan.lokasi
        val d = t.data
        if (d.lat == null || d.lng == null || saya == null) {
            val kuat = t.rssi?.let { if (it > -65) "sinyal kuat (dekat)" else if (it > -85) "sinyal sedang" else "sinyal lemah (jauh)" }
            return (if (saya == null) "Menunggu lokasi HP ini" else "Lokasinya belum ada") + (kuat?.let { " · $it" } ?: "")
        }
        val meter = Jarak.meter(saya.latitude, saya.longitude, d.lat, d.lng)
        val arah = Jarak.namaArah(Jarak.arah(saya.latitude, saya.longitude, d.lat, d.lng))
        // Di bawah jumlah melesetnya dua GPS, arah tidak bisa dipercaya.
        val kira = if (meter < saya.accuracy + d.akurasi) " (arah kira-kira)" else ""
        return "${Jarak.teks(meter)} ke $arah$kira"
    }

    private fun meterKe(t: Temuan): Double? {
        val saya = Keadaan.lokasi ?: return null
        val d = t.data
        return if (d.lat == null || d.lng == null) null else Jarak.meter(saya.latitude, saya.longitude, d.lat, d.lng)
    }

    private fun jarakKe(t: Temuan) = meterKe(t)?.let { " (${Jarak.teks(it)})" } ?: ""

    private fun urutan(s: Status) = when (s) {
        Status.BUTUH_BANTUAN -> 0
        Status.BELUM_SAMPAI -> 1
        else -> 2
    }

    private fun temuan() = Keadaan.penerus.semua(SystemClock.elapsedRealtime())

    private fun tampilMasalah(v: TextView) {
        v.text = Keadaan.masalah ?: ""
        v.visibility = if (Keadaan.masalah == null) View.GONE else View.VISIBLE
    }

    // ---------- layanan dan izin ----------

    private fun mulai(peran: Peran, status: Status = Status.BELUM_SAMPAI) {
        Keadaan.penerus.kosongkan()
        Keadaan.id = SecureRandom().nextInt(0xFFFFFF) + 1
        Keadaan.peran = peran
        Keadaan.status = status
        Keadaan.masalah = null
        startForegroundService(Intent(this, LayananSinyal::class.java))
    }

    private fun matikan() {
        Keadaan.peran = Peran.MATI
        stopService(Intent(this, LayananSinyal::class.java))
        beranda()
    }

    private fun minta(lanjut: () -> Unit) {
        val perlu = mutableListOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
        if (Build.VERSION.SDK_INT >= 31) {
            perlu += listOf(Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_ADVERTISE, Manifest.permission.BLUETOOTH_CONNECT)
        }
        if (Build.VERSION.SDK_INT >= 33) perlu += Manifest.permission.POST_NOTIFICATIONS
        setelahIzin = lanjut
        requestPermissions(perlu.toTypedArray(), 1)
    }

    override fun onRequestPermissionsResult(kode: Int, izin: Array<out String>, hasil: IntArray) {
        if (kode == LayarWeb.IZIN_LOKASI_WEB) {
            web.izinLokasiDijawab(hasil.any { it == PackageManager.PERMISSION_GRANTED })
            return
        }
        // Izin pemberitahuan boleh ditolak; yang lain wajib.
        val ditolak = izin.indices.any { hasil.getOrNull(it) != PackageManager.PERMISSION_GRANTED && izin[it] != Manifest.permission.POST_NOTIFICATIONS }
        if (ditolak || izin.isEmpty()) {
            AlertDialog.Builder(this).setMessage("Izin Lokasi (tepat) dan Perangkat di sekitar diperlukan. Buka Pengaturan aplikasi lalu izinkan.").setPositiveButton("Mengerti", null).show()
            return
        }
        val adapter = getSystemService(android.bluetooth.BluetoothManager::class.java).adapter
        if (adapter != null && !adapter.isEnabled) startActivity(Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE))
        setelahIzin()
    }

    // ---------- bahan tampilan ----------

    private fun dp(n: Int) = (n * resources.displayMetrics.density).toInt()

    private fun layar(nama: String): LinearLayout {
        layarAktif = nama
        segarkan = {}
        radar = null
        val isi = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(32), dp(20), dp(32))
        }
        val gulung = ScrollView(this)
        gulung.clipToPadding = false
        gulung.setPadding(0, 0, 0, bawah.height + dp(24))
        gulung.background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(Color.parseColor("#FBF6EE"), Color.parseColor("#EFE2CE")))
        gulung.addView(isi)
        isiRadar.removeAllViews()
        isiRadar.addView(gulung)
        return isi
    }

    private fun teks(isi: String, ukuran: Float = 17f, tebal: Boolean = false, redup: Boolean = false, jarakAtas: Int = 14) = TextView(this).apply {
        text = isi
        textSize = ukuran
        setTextColor(Color.parseColor(if (redup) "#6B5A4C" else "#2B1D14"))
        if (tebal) setTypeface(typeface, android.graphics.Typeface.BOLD)
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(jarakAtas) }
    }

    private fun tombol(label: String, utama: Boolean = false, aksi: () -> Unit) = Button(this).apply {
        text = label
        textSize = 17f
        isAllCaps = false
        gravity = Gravity.CENTER
        minHeight = dp(56)
        setTextColor(Color.parseColor(if (utama) "#FFF8EC" else "#2B1D14"))
        val warna = if (utama) intArrayOf(Color.parseColor("#6B4630"), Color.parseColor("#2B1D14")) else intArrayOf(Color.parseColor("#FFFDF9"), Color.parseColor("#EDE0CC"))
        background = GradientDrawable(GradientDrawable.Orientation.TL_BR, warna).apply { cornerRadius = dp(28).toFloat() }
        stateListAnimator = null
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(14) }
        setOnClickListener { aksi() }
    }
}
