package br.com.radarkm.app

import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.provider.Settings
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView

class OverlayService : Service() {

    private var windowManager: WindowManager? = null
    private var overlayView: View? = null
    private var params: WindowManager.LayoutParams? = null
    private val mainHandler = Handler(Looper.getMainLooper())
    private val autoHideRunnable = Runnable { removeOverlay() }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!Settings.canDrawOverlays(this)) return START_NOT_STICKY

        val verdict = intent?.getStringExtra(EXTRA_VERDICT) ?: "green"
        val score = intent?.getIntExtra(EXTRA_SCORE, 85) ?: 85
        val headline = intent?.getStringExtra(EXTRA_HEADLINE) ?: "ACEITA"
        val netBrl = intent?.getDoubleExtra(EXTRA_NET_BRL, 0.0) ?: 0.0
        val hourlyBrl = intent?.getDoubleExtra(EXTRA_HOURLY_BRL, 0.0) ?: 0.0
        val minutes = intent?.getIntExtra(EXTRA_MINUTES, 15) ?: 15
        val reason = intent?.getStringExtra(EXTRA_REASON) ?: ""

        showOrUpdateOverlay(verdict, score, headline, netBrl, hourlyBrl, minutes, reason)
        return START_NOT_STICKY
    }

    private fun showOrUpdateOverlay(
        verdict: String,
        score: Int,
        headline: String,
        netBrl: Double,
        hourlyBrl: Double,
        minutes: Int,
        reason: String
    ) {
        if (windowManager == null) {
            windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        }

        if (overlayView == null) {
            val inflater = LayoutInflater.from(this)
            val view = inflater.inflate(R.layout.overlay_card, null)

            val layoutParams = WindowManager.LayoutParams(
                WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                    WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
                y = 140
            }

            view.findViewById<TextView>(R.id.btnCloseOverlay).setOnClickListener {
                removeOverlay()
            }

            // Permite arrastar o card para qualquer posição da tela
            var initialX = 0
            var initialY = 0
            var touchX = 0f
            var touchY = 0f
            view.setOnTouchListener { _, event ->
                when (event.action) {
                    MotionEvent.ACTION_DOWN -> {
                        initialX = layoutParams.x
                        initialY = layoutParams.y
                        touchX = event.rawX
                        touchY = event.rawY
                        true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        layoutParams.x = initialX + (event.rawX - touchX).toInt()
                        layoutParams.y = initialY + (event.rawY - touchY).toInt()
                        windowManager?.updateViewLayout(view, layoutParams)
                        true
                    }
                    else -> false
                }
            }

            windowManager?.addView(view, layoutParams)
            overlayView = view
            params = layoutParams
        }

        val view = overlayView ?: return
        val root = view.findViewById<LinearLayout>(R.id.overlayRoot)
        val txtHeadline = view.findViewById<TextView>(R.id.txtOverlayHeadline)
        val txtScore = view.findViewById<TextView>(R.id.txtOverlayScore)
        val txtNet = view.findViewById<TextView>(R.id.txtOverlayNet)
        val txtHourly = view.findViewById<TextView>(R.id.txtOverlayHourly)
        val txtTime = view.findViewById<TextView>(R.id.txtOverlayTime)
        val txtReason = view.findViewById<TextView>(R.id.txtOverlayReason)

        when (verdict) {
            "green" -> {
                root.setBackgroundResource(R.drawable.overlay_bg_green)
                txtScore.setBackgroundColor(Color.parseColor("#10B981"))
                txtScore.setTextColor(Color.parseColor("#05070A"))
            }
            "yellow" -> {
                root.setBackgroundResource(R.drawable.overlay_bg_yellow)
                txtScore.setBackgroundColor(Color.parseColor("#F59E0B"))
                txtScore.setTextColor(Color.parseColor("#05070A"))
            }
            else -> {
                root.setBackgroundResource(R.drawable.overlay_bg_red)
                txtScore.setBackgroundColor(Color.parseColor("#F43F5E"))
                txtScore.setTextColor(Color.WHITE)
            }
        }

        txtHeadline.text = headline
        txtScore.text = "$score/100"
        txtNet.text = "Líq: R$ ${"%.2f".format(netBrl)}"
        txtHourly.text = "R$ ${hourlyBrl.toInt()}/h"
        txtTime.text = "$minutes min"
        txtReason.text = reason

        mainHandler.removeCallbacks(autoHideRunnable)
        mainHandler.postDelayed(autoHideRunnable, 12000)
    }

    private fun removeOverlay() {
        mainHandler.removeCallbacks(autoHideRunnable)
        overlayView?.let {
            try {
                windowManager?.removeView(it)
            } catch (_: Exception) {
            }
        }
        overlayView = null
        stopSelf()
    }

    override fun onDestroy() {
        removeOverlay()
        super.onDestroy()
    }

    companion object {
        private const val EXTRA_VERDICT = "verdict"
        private const val EXTRA_SCORE = "score"
        private const val EXTRA_HEADLINE = "headline"
        private const val EXTRA_NET_BRL = "net_brl"
        private const val EXTRA_HOURLY_BRL = "hourly_brl"
        private const val EXTRA_MINUTES = "minutes"
        private const val EXTRA_REASON = "reason"

        fun show(context: Context, result: ScoreResult) {
            val intent = Intent(context, OverlayService::class.java).apply {
                putExtra(EXTRA_VERDICT, result.verdict)
                putExtra(EXTRA_SCORE, result.score)
                putExtra(EXTRA_HEADLINE, result.headline)
                putExtra(EXTRA_NET_BRL, result.netContributionBrl)
                putExtra(EXTRA_HOURLY_BRL, result.netPerHourBrl)
                putExtra(EXTRA_MINUTES, result.adjustedMinutes)
                putExtra(EXTRA_REASON, result.reason)
            }
            context.startService(intent)
        }
    }
}
