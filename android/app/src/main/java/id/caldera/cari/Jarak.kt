package id.caldera.cari

import kotlin.math.asin
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

object Jarak {
    private const val BUMI = 6_371_000.0

    fun meter(lat1: Double, lng1: Double, lat2: Double, lng2: Double): Double {
        val a = sin(Math.toRadians(lat2 - lat1) / 2).pow(2) +
            cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(Math.toRadians(lng2 - lng1) / 2).pow(2)
        return 2 * BUMI * asin(sqrt(a.coerceIn(0.0, 1.0)))
    }

    /** Arah dari titik 1 ke titik 2 dalam derajat, 0 = utara, searah jarum jam. */
    fun arah(lat1: Double, lng1: Double, lat2: Double, lng2: Double): Double {
        val f1 = Math.toRadians(lat1)
        val f2 = Math.toRadians(lat2)
        val dl = Math.toRadians(lng2 - lng1)
        val y = sin(dl) * cos(f2)
        val x = cos(f1) * sin(f2) - sin(f1) * cos(f2) * cos(dl)
        return (Math.toDegrees(atan2(y, x)) + 360) % 360
    }

    private val MATA = listOf("utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut")

    fun namaArah(derajat: Double) = MATA[(((derajat % 360 + 360) % 360) / 45).roundToInt() % 8]

    /** Dibulatkan kasar karena GPS HP meleset beberapa meter. */
    fun teks(meter: Double) = when {
        meter < 10 -> "sangat dekat"
        meter < 1000 -> "± ${(meter / 10).roundToInt() * 10} m"
        else -> "± ${(meter / 100).roundToInt() / 10.0} km"
    }

    /** Rata-rata bergerak di lingkaran, supaya 350 dan 10 derajat tidak dirata-rata jadi 180. */
    fun ratakanArah(lama: Double, baru: Double, bobot: Double = 0.2): Double {
        val x = bobot * cos(Math.toRadians(baru)) + (1 - bobot) * cos(Math.toRadians(lama))
        val y = bobot * sin(Math.toRadians(baru)) + (1 - bobot) * sin(Math.toRadians(lama))
        return (Math.toDegrees(atan2(y, x)) + 360) % 360
    }
}
