package br.com.radarkm.app

import android.Manifest
import android.accessibilityservice.AccessibilityService
import android.content.Context
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationManager
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import androidx.core.content.ContextCompat
import java.util.Locale
import java.util.concurrent.Executors

class RadarAccessibilityService : AccessibilityService(), TextToSpeech.OnInitListener {

    private val executor = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())
    private var tts: TextToSpeech? = null
    private var ttsReady = false
    private var lastSignature: String? = null
    private var lastShownAtMs: Long = 0L

    override fun onServiceConnected() {
        super.onServiceConnected()
        tts = TextToSpeech(this, this)
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val res = tts?.setLanguage(Locale("pt", "BR"))
            ttsReady = res != TextToSpeech.LANG_MISSING_DATA && res != TextToSpeech.LANG_NOT_SUPPORTED
            tts?.setSpeechRate(1.08f)
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        val root = rootInActiveWindow ?: return
        val pkg = event?.packageName?.toString() ?: root.packageName?.toString() ?: return

        val texts = mutableListOf<String>()
        collectTexts(root, texts)

        val card = RideCardParser.parse(pkg, texts) ?: return

        val now = System.currentTimeMillis()
        if (card.signature == lastSignature && now - lastShownAtMs < 15000) {
            return
        }
        lastSignature = card.signature
        lastShownAtMs = now

        val serverUrl = ConfigStore.getServerUrl(this)
        val location = getBestLastLocation()

        if (serverUrl.isNotBlank()) {
            executor.execute {
                val remote = ApiClient.scoreOnServer(
                    serverUrl = serverUrl,
                    card = card,
                    lat = location?.latitude,
                    lng = location?.longitude
                )
                val finalResult = remote ?: LocalEconomicsEngine.scoreOffline(this, card)
                mainHandler.post {
                    deliverResult(finalResult)
                }
            }
        } else {
            val local = LocalEconomicsEngine.scoreOffline(this, card)
            deliverResult(local)
        }
    }

    private fun deliverResult(result: ScoreResult) {
        OverlayService.show(this, result)

        if (ttsReady && ConfigStore.isVoiceEnabled(this)) {
            val speech = when (result.verdict) {
                "green" -> "Aceita. ${"%.2f".format(result.netPerKmBrl).replace(".", " vírgula ")} por quilômetro."
                "yellow" -> "Atenção. Avalie o destino."
                else -> "Recusa. Baixo retorno."
            }
            tts?.speak(speech, TextToSpeech.QUEUE_FLUSH, null, "radarkm_verdict")
        }
    }

    private fun collectTexts(node: AccessibilityNodeInfo?, out: MutableList<String>) {
        if (node == null) return
        val txt = node.text?.toString()?.trim()
        if (!txt.isNullOrEmpty()) {
            out.add(txt)
        }
        for (i in 0 until node.childCount) {
            collectTexts(node.getChild(i), out)
        }
    }

    private fun getBestLastLocation(): Location? {
        val hasFine = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        if (!hasFine) return null

        val lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
        return try {
            lm.getLastKnownLocation(LocationManager.GPS_PROVIDER)
                ?: lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
        } catch (_: SecurityException) {
            null
        }
    }

    override fun onInterrupt() {
        // No-op
    }

    override fun onDestroy() {
        tts?.stop()
        tts?.shutdown()
        executor.shutdownNow()
        super.onDestroy()
    }
}
