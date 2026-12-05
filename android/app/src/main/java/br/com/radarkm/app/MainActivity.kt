package br.com.radarkm.app

import android.Manifest
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {

    private lateinit var txtAccessibility: TextView
    private lateinit var txtOverlay: TextView
    private lateinit var txtGps: TextView
    private lateinit var edtServerUrl: EditText
    private lateinit var chkVoice: CheckBox

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        txtAccessibility = findViewById(R.id.txtStatusAccessibility)
        txtOverlay = findViewById(R.id.txtStatusOverlay)
        txtGps = findViewById(R.id.txtStatusGps)
        edtServerUrl = findViewById(R.id.edtServerUrl)
        chkVoice = findViewById(R.id.chkVoiceAlerts)

        edtServerUrl.setText(ConfigStore.getServerUrl(this))
        chkVoice.isChecked = ConfigStore.isVoiceEnabled(this)

        findViewById<Button>(R.id.btnEnableOverlay).setOnClickListener {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:$packageName")
            )
            startActivity(intent)
        }

        findViewById<Button>(R.id.btnEnableAccessibility).setOnClickListener {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }

        findViewById<Button>(R.id.btnRequestGps).setOnClickListener {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                ),
                1001
            )
        }

        findViewById<Button>(R.id.btnSaveConfig).setOnClickListener {
            ConfigStore.saveConfig(
                this,
                edtServerUrl.text.toString(),
                chkVoice.isChecked
            )
            Toast.makeText(this, "Configuração salva!", Toast.LENGTH_SHORT).show()
        }

        findViewById<Button>(R.id.btnTestOverlay).setOnClickListener {
            if (!Settings.canDrawOverlays(this)) {
                Toast.makeText(
                    this,
                    "Libere a permissão de Janela Flutuante primeiro.",
                    Toast.LENGTH_LONG
                ).show()
                return@setOnClickListener
            }

            OverlayService.show(
                this,
                ScoreResult(
                    verdict = "green",
                    score = 92,
                    headline = "ACEITA • R$ 2,48/km líq",
                    netContributionBrl = 83.50,
                    netPerKmBrl = 2.48,
                    netPerHourBrl = 119.0,
                    adjustedMinutes = 42,
                    reason = "Teste Cronos 1.3 • FLN → Jurerê (Comfort)"
                )
            )
        }
    }

    override fun onResume() {
        super.onResume()
        refreshStatuses()
    }

    private fun refreshStatuses() {
        val overlayOk = Settings.canDrawOverlays(this)
        txtOverlay.text = if (overlayOk) {
            "• Janela Flutuante: ATIVA"
        } else {
            "• Janela Flutuante: Pendente"
        }
        txtOverlay.setTextColor(
            ContextCompat.getColor(this, if (overlayOk) R.color.emerald else R.color.amber)
        )

        val accOk = isAccessibilityEnabled()
        txtAccessibility.text = if (accOk) {
            "• Leitor Uber/99: ATIVO"
        } else {
            "• Leitor Uber/99: Pendente"
        }
        txtAccessibility.setTextColor(
            ContextCompat.getColor(this, if (accOk) R.color.emerald else R.color.amber)
        )

        val gpsOk = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        txtGps.text = if (gpsOk) {
            "• GPS Grande Floripa: ATIVO"
        } else {
            "• GPS Grande Floripa: Pendente"
        }
        txtGps.setTextColor(
            ContextCompat.getColor(this, if (gpsOk) R.color.emerald else R.color.amber)
        )
    }

    private fun isAccessibilityEnabled(): Boolean {
        val expected = ComponentName(this, RadarAccessibilityService::class.java).flattenToString()
        val enabled = Settings.Secure.getString(
            contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: return false
        return enabled.split(':').any { it.equals(expected, ignoreCase = true) }
    }
}
