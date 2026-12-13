package id.caldera.cari

import android.content.Context
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator

/** Getar panjang dan bunyi alarm sekitar delapan detik. */
object Alarm {
    fun bunyikan(konteks: Context) {
        @Suppress("DEPRECATION")
        konteks.getSystemService(Vibrator::class.java)?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 800, 300, 800, 300, 800, 300, 1200), -1))
        val nada = runCatching {
            RingtoneManager.getRingtone(konteks, RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM))?.apply {
                audioAttributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build()
                play()
            }
        }.getOrNull()
        Handler(Looper.getMainLooper()).postDelayed({ runCatching { nada?.stop() } }, 8_000)
    }
}
