package id.caldera.cari

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient

/** Halaman warga dari situs CALDERA. Sesudah sekali dibuka, tetap tampil tanpa sinyal. */
@SuppressLint("SetJavaScriptEnabled")
class LayarWeb(
    private val layar: Activity,
    private val tabAktif: () -> String,
    private val alamatDibuka: (String) -> Unit,
    private val bukaRadar: () -> Unit,
    private val adaKabar: (String, Boolean) -> Unit,
    private val terjebak: () -> Unit,
    private val gantiDusun: () -> Unit,
    private val gagalMuat: () -> Unit,
) {
    val tampilan = WebView(layar)
    private var izinTertunda: Pair<String, GeolocationPermissions.Callback>? = null
    private var berkasTertunda: ValueCallback<Array<Uri>>? = null

    /** Dipanggil halaman web. Hanya dilayani bila halaman yang tampil memang milik CALDERA. */
    inner class Jembatan {
        private fun dariKita(aksi: () -> Unit) {
            layar.runOnUiThread { if (Tautan.milikKita(tampilan.url ?: "")) aksi() }
        }

        @JavascriptInterface
        fun kabarBaru(id: String, latihan: Boolean) = dariKita { adaKabar(id.take(60), latihan) }

        @JavascriptInterface
        fun terjebak() = dariKita { this@LayarWeb.terjebak() }

        @JavascriptInterface
        fun gantiDusun() = dariKita { this@LayarWeb.gantiDusun() }
    }

    init {
        tampilan.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            setGeolocationEnabled(true)
            userAgentString = "$userAgentString CalderaApp"
        }
        tampilan.addJavascriptInterface(Jembatan(), "CalderaApp")
        tampilan.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val alamat = request.url
                if (alamat.scheme == "calderacari") {
                    bukaRadar()
                    return true
                }
                if (Tautan.milikKita(alamat.toString())) return false
                buka(alamat)
                return true
            }

            override fun onPageFinished(view: WebView, url: String) {
                pakaiTab()
            }

            // Juga terpanggil saat halaman berpindah tanpa dimuat ulang (mis. sesudah masuk).
            override fun doUpdateVisitedHistory(view: WebView, url: String, isReload: Boolean) {
                alamatDibuka(url)
            }

            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                if (request.isForMainFrame) gagalMuat()
            }
        }
        tampilan.webChromeClient = object : WebChromeClient() {
            // Untuk unggah CSV di dasbor desa.
            override fun onShowFileChooser(view: WebView, hasil: ValueCallback<Array<Uri>>, atur: FileChooserParams): Boolean {
                berkasTertunda?.onReceiveValue(null)
                berkasTertunda = hasil
                return runCatching { layar.startActivityForResult(atur.createIntent(), PILIH_BERKAS) }.isSuccess.also { if (!it) berkasTertunda = null }
            }

            override fun onGeolocationPermissionsShowPrompt(origin: String, callback: GeolocationPermissions.Callback) {
                if (!Tautan.milikKita(origin)) {
                    callback.invoke(origin, false, false)
                } else if (layar.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    callback.invoke(origin, true, false)
                } else {
                    izinTertunda = origin to callback
                    layar.requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), IZIN_LOKASI_WEB)
                }
            }
        }
    }

    fun izinLokasiDijawab(diizinkan: Boolean) {
        izinTertunda?.let { (asal, jawab) -> jawab.invoke(asal, diizinkan, false) }
        izinTertunda = null
    }

    fun berkasDipilih(kode: Int, data: Intent?) {
        berkasTertunda?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(kode, data))
        berkasTertunda = null
    }

    /** Menu bawah hanya mengganti bagian yang terlihat; halaman tidak dimuat ulang. */
    fun pakaiTab() {
        // Pembagian per menu hanya untuk halaman warga; halaman petugas tampil utuh.
        if (Tautan.dusunHalaman(tampilan.url ?: "") == null) return
        val tab = tabAktif()
        tampilan.evaluateJavascript("document.documentElement.dataset.app='1';document.documentElement.dataset.tab='$tab';window.scrollTo(0,0)", null)
    }

    private fun buka(alamat: Uri) {
        val aksi = if (alamat.scheme == "tel") Intent.ACTION_DIAL else Intent.ACTION_VIEW
        runCatching { layar.startActivity(Intent(aksi, alamat)) }
    }

    companion object {
        const val IZIN_LOKASI_WEB = 2
        const val PILIH_BERKAS = 3
    }
}
