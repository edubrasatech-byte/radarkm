package br.com.radarkm.app

import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

object ApiClient {
    fun scoreOnServer(
        serverUrl: String,
        card: ParsedRideCard,
        lat: Double?,
        lng: Double?
    ): ScoreResult? {
        if (serverUrl.isBlank()) return null
        return try {
            val url = URL("$serverUrl/api/score")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 1800
                readTimeout = 2200
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
            }

            val payload = JSONObject().apply {
                put("platform", card.platform)
                put("fareBrl", card.fareBrl)
                put("pickupKm", card.pickupKm)
                put("tripKm", card.tripKm)
                put("durationMinutes", card.durationMinutes)
                if (card.destinationText.isNotBlank()) {
                    put("destinationText", card.destinationText)
                }
                if (lat != null && lng != null) {
                    put("lat", lat)
                    put("lng", lng)
                }
            }

            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                writer.write(payload.toString())
            }

            if (conn.responseCode !in 200..299) return null
            val body = conn.inputStream.bufferedReader().use { it.readText() }
            val json = JSONObject(body)
            val eval = json.getJSONObject("evaluation")

            val reasonsArr = eval.optJSONArray("reasons")
            val firstReason = if (reasonsArr != null && reasonsArr.length() > 0) {
                reasonsArr.getString(0)
            } else {
                ""
            }
            val warning = eval.optString("warningNote", "")
            val opp = eval.optString("opportunityAlert", "")
            val combinedReason = listOf(firstReason, warning, opp)
                .filter { it.isNotBlank() && it != "null" }
                .joinToString(" • ")
                .ifBlank { "RadarKM Grande Floripa" }

            ScoreResult(
                verdict = eval.getString("verdict"),
                score = eval.getInt("score"),
                headline = eval.getString("headline"),
                netContributionBrl = eval.getDouble("netContributionBrl"),
                netPerKmBrl = eval.getDouble("netPerKmBrl"),
                netPerHourBrl = eval.getDouble("netPerHourBrl"),
                adjustedMinutes = eval.getInt("estimatedAdjustedMinutes"),
                reason = combinedReason
            )
        } catch (_: Exception) {
            null
        }
    }
}
