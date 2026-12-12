package id.caldera.cari

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.location.Location
import android.view.View
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/** Titik warga di sekitar HP ini. Atas radar = arah hadap HP. */
class RadarView(context: Context) : View(context) {
    var lokasi: Location? = null
    var temuan: List<Temuan> = emptyList()
    var hadap = 0.0

    private val kuas = Paint(Paint.ANTI_ALIAS_FLAG)
    private val kepadatan = resources.displayMetrics.density

    override fun onMeasure(w: Int, h: Int) {
        val sisi = min(MeasureSpec.getSize(w), (320 * kepadatan).toInt())
        setMeasuredDimension(MeasureSpec.getSize(w), sisi)
    }

    override fun onDraw(c: Canvas) {
        val x = width / 2f
        val y = height / 2f
        val r = min(x, y) - 18 * kepadatan
        kuas.style = Paint.Style.FILL
        kuas.color = Color.parseColor("#2B1D14")
        c.drawCircle(x, y, r + 14 * kepadatan, kuas)
        kuas.style = Paint.Style.STROKE
        kuas.strokeWidth = 1.5f * kepadatan
        kuas.color = Color.parseColor("#7A5C45")
        for (i in 1..3) c.drawCircle(x, y, r * i / 3, kuas)

        val saya = lokasi
        val bertitik = if (saya == null) emptyList() else temuan.filter { it.data.status != Status.TIM && it.data.lat != null }
            .map { Triple(it, Jarak.meter(saya.latitude, saya.longitude, it.data.lat!!, it.data.lng!!), Jarak.arah(saya.latitude, saya.longitude, it.data.lat, it.data.lng!!)) }
        val jangkau = max(50.0, bertitik.maxOfOrNull { it.second } ?: 0.0)

        kuas.style = Paint.Style.FILL
        kuas.textAlign = Paint.Align.CENTER
        kuas.textSize = 12 * kepadatan
        kuas.color = Color.parseColor("#F5EEE1")
        val utara = Math.toRadians(-hadap)
        c.drawText("U", x + (r + 6 * kepadatan) * sin(utara).toFloat(), y - (r + 6 * kepadatan) * cos(utara).toFloat() + 4 * kepadatan, kuas)
        c.drawText("${jangkau.toInt()} m", x, y - r + 14 * kepadatan, kuas)
        c.drawCircle(x, y, 6 * kepadatan, kuas)

        for ((t, meter, arah) in bertitik) {
            val sudut = Math.toRadians(arah - hadap)
            val jauh = (r * min(1.0, meter / jangkau)).toFloat()
            kuas.color = warna(t.data.status)
            c.drawCircle(x + jauh * sin(sudut).toFloat(), y - jauh * cos(sudut).toFloat(), 9 * kepadatan, kuas)
        }
    }

    companion object {
        // Sengaja warna dingin: hijau, kuning, dan merah dipakai untuk status gunung.
        fun warna(s: Status) = Color.parseColor(
            when (s) {
                Status.BUTUH_BANTUAN -> "#8B5CF6"
                Status.BELUM_SAMPAI -> "#38BDF8"
                Status.SUDAH_SAMPAI -> "#1E3A8A"
                Status.TIM -> "#F5EEE1"
            },
        )
    }
}
