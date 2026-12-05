import {
  calculateEconomics,
  evaluateRideContribution,
  PLATFORM_LABELS,
} from "./economics";
import {
  getBridgeBottleneckFactor,
  getMicrozoneById,
} from "./floripa-zones";
import { getActiveAndUpcomingWaves } from "./waves-radar";
import type {
  DemandWave,
  DriverProfile,
  RideEvaluation,
  RideOfferInput,
  ScorerVerdict,
  ShiftSummary,
} from "./types";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function scoreRideOffer(
  profile: DriverProfile,
  offer: RideOfferInput,
  waves: DemandWave[],
  shiftSummary?: ShiftSummary
): RideEvaluation {
  const econ = calculateEconomics(profile);
  const origin = getMicrozoneById(offer.originZoneId);
  const dest = getMicrozoneById(offer.destinationZoneId);

  const weatherTimeMultiplier =
    offer.weather === "heavy_rain"
      ? 1.32
      : offer.weather === "light_rain"
      ? 1.15
      : 1.0;

  const bridge = getBridgeBottleneckFactor(
    offer.originZoneId,
    offer.destinationZoneId,
    offer.hourOfDay
  );

  const bridgeTimeMultiplier = 1 + bridge.penaltyPct / 100;
  const estimatedAdjustedMinutes = Math.max(
    1,
    Math.round(offer.durationMinutes * weatherTimeMultiplier * bridgeTimeMultiplier)
  );

  const contrib = evaluateRideContribution(
    profile,
    offer.fareBrl,
    offer.pickupKm,
    offer.tripKm,
    estimatedAdjustedMinutes
  );

  let score = 50;
  const reasons: string[] = [];
  let warningNote: string | undefined;
  let opportunityAlert: string | undefined;

  // 1. Rentabilidade por KM líquido
  if (contrib.netPerKmBrl >= profile.minNetBrlPerKm * 1.35) {
    score += 24;
    reasons.push(`Excelente R$ ${contrib.netPerKmBrl.toFixed(2)}/km líquido`);
  } else if (contrib.netPerKmBrl >= profile.minNetBrlPerKm) {
    score += 12;
    reasons.push(`Acima do piso de R$ ${profile.minNetBrlPerKm.toFixed(2)}/km`);
  } else if (contrib.netPerKmBrl >= profile.minNetBrlPerKm * 0.78) {
    score -= 10;
    reasons.push(`R$/km líquido apertado (R$ ${contrib.netPerKmBrl.toFixed(2)})`);
  } else {
    score -= 28;
    reasons.push(`Abaixo do custo-meta (R$ ${contrib.netPerKmBrl.toFixed(2)}/km)`);
  }

  // 2. Rentabilidade por Hora líquida (já ajustada por chuva + ponte)
  if (contrib.netPerHourBrl >= profile.minNetBrlPerHour * 1.3) {
    score += 18;
    reasons.push(`Ritmo forte de R$ ${contrib.netPerHourBrl.toFixed(0)}/h líquida`);
  } else if (contrib.netPerHourBrl >= profile.minNetBrlPerHour) {
    score += 8;
  } else if (contrib.netPerHourBrl >= profile.minNetBrlPerHour * 0.75) {
    score -= 10;
    reasons.push(`Tempo ajustado reduz ganho para R$ ${contrib.netPerHourBrl.toFixed(0)}/h`);
  } else {
    score -= 22;
    reasons.push(`Ganho/hora baixo (${contrib.netPerHourBrl.toFixed(0)}/h)`);
  }

  // 3. Destino (Índice de Retorno + Estratégia Alugado vs Próprio)
  if (dest.returnIndex >= 85) {
    score += 12;
    reasons.push(`Destino quente (${dest.name} • retorno ${dest.returnIndex}%)`);
  } else if (dest.returnIndex >= 70) {
    score += 4;
  } else if (dest.returnIndex >= 55) {
    score -= econ.marginalOnlyStrategy ? 6 : 12;
    warningNote = `Retorno moderado em ${dest.name}.`;
  } else {
    score -= econ.marginalOnlyStrategy ? 14 : 22;
    warningNote = `Alerta de volta vazia em ${dest.name} (retorno ${dest.returnIndex}%).`;
  }

  // 4. Penalidade de Ponte Pedro Ivo / Colombo Salles em horário crítico
  if (bridge.crosses && bridge.penaltyPct >= 20) {
    score -= 12;
    warningNote =
      bridge.direction === "out_island"
        ? `Saída da Ilha pela ponte congestionada (+${bridge.penaltyPct}% tempo).`
        : `Entrada da Ilha pela ponte com retenção (+${bridge.penaltyPct}% tempo).`;
  }

  // 5. Deslocamento de embarque excessivo
  if (offer.pickupKm > 2.5 && offer.pickupKm > offer.tripKm * 0.45) {
    score -= 10;
    reasons.push(`Embarque distante (${offer.pickupKm.toFixed(1)} km vazio)`);
  }

  // 6. Custo de Oportunidade: Comfort + Ondas Ativas (FLN / Rita Maria / Eventos)
  const hasComfort =
    profile.vehicle.enabledCategories.includes("uber_comfort") ||
    profile.vehicle.enabledCategories.includes("uber_black");
  const isEconomyCall =
    offer.platform === "uber_x" || offer.platform === "99_pop";
  const activeWaves = getActiveAndUpcomingWaves(waves, offer.hourOfDay);
  const nearComfortWave = activeWaves.find(
    (w) =>
      w.recommendedMode === "comfort_priority" &&
      w.minutesToPeak <= 25 &&
      w.minutesToPeak >= -20
  );

  if (
    hasComfort &&
    isEconomyCall &&
    (origin.comfortAffinity >= 85 || nearComfortWave)
  ) {
    score -= 11;
    opportunityAlert = nearComfortWave
      ? `Onda de Comfort ativa/próxima (${nearComfortWave.zoneName}): cuidado ao travar carro no ${PLATFORM_LABELS[offer.platform]}.`
      : `Zona nobre de Comfort (${origin.name}): só pegue ${PLATFORM_LABELS[offer.platform]} se pagar muito bem.`;
  }

  // 7. Regra dos 300 km/dia na reta final do turno
  if (
    shiftSummary &&
    shiftSummary.totalKm >= profile.dailyKmTarget * 0.72 &&
    contrib.netPerKmBrl < econ.recommendedMinGrossPerKmBrl * 0.85
  ) {
    score -= 8;
    reasons.push(
      `Reta final dos ${profile.dailyKmTarget} km: priorize R$/km mais alto.`
    );
  }

  // Bônus se destino coincide com onda ativa nos próximos 35 min
  const destWave = activeWaves.find(
    (w) => w.zoneId === offer.destinationZoneId && w.minutesToPeak >= -10 && w.minutesToPeak <= 40
  );
  if (destWave) {
    score += 12;
    reasons.push(`Te posiciona para onda: ${destWave.title}`);
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const verdict: ScorerVerdict =
    clampedScore >= 70 ? "green" : clampedScore >= 46 ? "yellow" : "red";

  const headline =
    verdict === "green"
      ? `ACEITA • R$ ${contrib.netPerKmBrl.toFixed(2)}/km líq`
      : verdict === "yellow"
      ? `ATENÇÃO • Avalie o destino`
      : `RECUSA • Baixo retorno/km`;

  return {
    verdict,
    score: clampedScore,
    headline,
    reasons,
    warningNote,
    totalKm: contrib.totalKm,
    grossPerKmBrl: contrib.grossPerKmBrl,
    variableCostBrl: round2(contrib.variableCostBrl),
    netContributionBrl: round2(contrib.netContributionBrl),
    netPerKmBrl: contrib.netPerKmBrl,
    netPerHourBrl: contrib.netPerHourBrl,
    estimatedAdjustedMinutes,
    opportunityAlert,
  };
}
