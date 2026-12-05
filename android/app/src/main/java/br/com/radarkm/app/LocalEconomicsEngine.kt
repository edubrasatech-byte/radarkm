package br.com.radarkm.app

import android.content.Context
import kotlin.math.max
import kotlin.math.roundToInt

data class ScoreResult(
    val verdict: String, // "green" | "yellow" | "red"
    val score: Int,
    val headline: String,
    val netContributionBrl: Double,
    val netPerKmBrl: Double,
    val netPerHourBrl: Double,
    val adjustedMinutes: Int,
    val reason: String
)

object LocalEconomicsEngine {
    fun scoreOffline(ctx: Context, card: ParsedRideCard): ScoreResult {
        val totalKm = max(0.2, card.pickupKm + card.tripKm)
        val varCost = totalKm * ConfigStore.getVariableCostPerKm(ctx)
        val netBrl = card.fareBrl - varCost
        val netPerKm = netBrl / totalKm
        val netPerHour = (netBrl / max(1, card.durationMinutes)) * 60.0

        val minKm = ConfigStore.getMinNetPerKm(ctx)
        val minHour = ConfigStore.getMinNetPerHour(ctx)

        var score = 50
        if (netPerKm >= minKm * 1.35) score += 25
        else if (netPerKm >= minKm) score += 12
        else if (netPerKm < minKm * 0.8) score -= 25

        if (netPerHour >= minHour * 1.25) score += 20
        else if (netPerHour >= minHour) score += 8
        else if (netPerHour < minHour * 0.75) score -= 20

        val finalScore = score.coerceIn(0, 100)
        val verdict = when {
            finalScore >= 70 -> "green"
            finalScore >= 46 -> "yellow"
            else -> "red"
        }

        val headline = when (verdict) {
            "green" -> "ACEITA • R$ ${"%.2f".format(netPerKm)}/km líq"
            "yellow" -> "ATENÇÃO • Avalie destino"
            else -> "RECUSA • R$ ${"%.2f".format(netPerKm)}/km líq"
        }

        return ScoreResult(
            verdict = verdict,
            score = finalScore,
            headline = headline,
            netContributionBrl = netBrl,
            netPerKmBrl = netPerKm,
            netPerHourBrl = netPerHour,
            adjustedMinutes = card.durationMinutes,
            reason = if (card.destinationText.isNotBlank()) {
                "Destino: ${card.destinationText.take(42)} (cálculo local <5ms)"
            } else {
                "Cálculo local instantâneo (${card.platform})"
            }
        )
    }
}
