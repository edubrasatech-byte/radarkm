package br.com.radarkm.app

data class ParsedRideCard(
    val platform: String,
    val fareBrl: Double,
    val pickupKm: Double,
    val tripKm: Double,
    val durationMinutes: Int,
    val destinationText: String,
    val signature: String
)

object RideCardParser {
    private val FARE_REGEX = Regex("""R\$\s*([0-9]{1,4}(?:[.,][0-9]{2})?)""")
    private val DIST_KM_REGEX = Regex("""([0-9]+(?:[.,][0-9]+)?)\s*km\b""", RegexOption.IGNORE_CASE)
    private val DIST_M_REGEX = Regex("""([0-9]{2,4})\s*m\b""", RegexOption.IGNORE_CASE)
    private val MIN_REGEX = Regex("""([0-9]{1,3})\s*min""", RegexOption.IGNORE_CASE)

    fun parse(packageName: String, texts: List<String>): ParsedRideCard? {
        if (texts.isEmpty()) return null
        val joined = texts.joinToString(" | ")

        // Garante que estamos diante de um card de oferta de corrida (preço + distância/tempo)
        val fareMatch = FARE_REGEX.find(joined) ?: return null
        val fareBrl = fareMatch.groupValues[1].replace(",", ".").toDoubleOrNull() ?: return null
        if (fareBrl < 5.0 || fareBrl > 1500.0) return null

        val kmValues = DIST_KM_REGEX.findAll(joined)
            .mapNotNull { it.groupValues[1].replace(",", ".").toDoubleOrNull() }
            .toList()
        val mValues = DIST_M_REGEX.findAll(joined)
            .mapNotNull { it.groupValues[1].toDoubleOrNull()?.div(1000.0) }
            .toList()

        val allDistances = (mValues + kmValues).filter { it in 0.05..250.0 }
        if (allDistances.isEmpty()) return null

        val minValues = MIN_REGEX.findAll(joined)
            .mapNotNull { it.groupValues[1].toIntOrNull() }
            .filter { it in 1..240 }
            .toList()
        if (minValues.isEmpty()) return null

        val pickupKm = if (allDistances.size >= 2) allDistances[0] else 0.8
        val tripKm = if (allDistances.size >= 2) allDistances[1] else allDistances[0]
        val durationMinutes = minValues.sum().coerceAtLeast(3)

        val lower = joined.lowercase()
        val platform = when {
            packageName.contains("ubercab") && lower.contains("comfort") -> "uber_comfort"
            packageName.contains("ubercab") && lower.contains("black") -> "uber_black"
            packageName.contains("ubercab") -> "uber_x"
            lower.contains("plus") || lower.contains("comfort") -> "99_plus"
            else -> "99_pop"
        }

        // Captura linhas longas de endereço para identificar bairro de destino em Floripa
        val addressCandidates = texts.filter {
            it.length >= 8 && !it.contains("R$") && !it.contains("min", ignoreCase = true)
        }
        val destinationText = addressCandidates.lastOrNull() ?: ""

        val signature = "$platform|${"%.2f".format(fareBrl)}|${"%.1f".format(tripKm)}|$durationMinutes"
        return ParsedRideCard(
            platform = platform,
            fareBrl = fareBrl,
            pickupKm = pickupKm,
            tripKm = tripKm,
            durationMinutes = durationMinutes,
            destinationText = destinationText,
            signature = signature
        )
    }
}
