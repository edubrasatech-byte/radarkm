package br.com.radarkm.app

import android.content.Context

object ConfigStore {
    private const val PREFS = "radarkm_prefs"
    private const val KEY_SERVER_URL = "server_url"
    private const val KEY_VOICE = "voice_enabled"
    private const val KEY_FUEL_COST_KM = "fuel_cost_km"
    private const val KEY_MIN_NET_KM = "min_net_km"
    private const val KEY_MIN_NET_HOUR = "min_net_hour"

    fun getServerUrl(ctx: Context): String {
        val prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        return prefs.getString(KEY_SERVER_URL, "") ?: ""
    }

    fun saveConfig(ctx: Context, serverUrl: String, voiceEnabled: Boolean) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_SERVER_URL, serverUrl.trim().trimEnd('/'))
            .putBoolean(KEY_VOICE, voiceEnabled)
            .apply()
    }

    fun isVoiceEnabled(ctx: Context): Boolean {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getBoolean(KEY_VOICE, true)
    }

    // Padrão Cronos 1.3 Manual Alugado: Etanol 4,29 / 10,5 ≈ R$ 0,41/km
    fun getVariableCostPerKm(ctx: Context): Double {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getFloat(KEY_FUEL_COST_KM, 0.41f)
            .toDouble()
    }

    fun getMinNetPerKm(ctx: Context): Double {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getFloat(KEY_MIN_NET_KM, 1.45f)
            .toDouble()
    }

    fun getMinNetPerHour(ctx: Context): Double {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getFloat(KEY_MIN_NET_HOUR, 42.0f)
            .toDouble()
    }
}
