import { calculateEconomics } from "./economics";
import { FLORIPA_MICROZONES, getMicrozoneById } from "./floripa-zones";
import { formatHourDecimal, getActiveAndUpcomingWaves } from "./waves-radar";
import type {
  DemandWave,
  DriverProfile,
  HourlyDirective,
  ShiftSummary,
  WeatherCondition,
} from "./types";

export function generateDailyTimeline(
  profile: DriverProfile,
  waves: DemandWave[],
  weather: WeatherCondition
): HourlyDirective[] {
  const hasComfort =
    profile.vehicle.enabledCategories.includes("uber_comfort") ||
    profile.vehicle.enabledCategories.includes("uber_black");
  const isRentedMarginal =
    calculateEconomics(profile).marginalOnlyStrategy;

  const hours = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

  return hours.map((hour) => {
    const activeWaves = waves.filter((w) => {
      const s = Math.floor(w.startHour);
      const e = w.endHour < w.startHour ? Math.ceil(w.endHour) + 24 : Math.ceil(w.endHour);
      const h = hour < s && e > 24 ? hour + 24 : hour;
      return h >= s && h <= e;
    });

    const ritaWave = activeWaves.find((w) => w.sourceType === "bus_rita_maria");
    const flnWave = activeWaves.find((w) => w.sourceType === "airport_fln");
    const eventWave = activeWaves.find((w) => w.sourceType === "event");

    let focusZoneId = profile.homeZoneId;
    let strategyMode: HourlyDirective["strategyMode"] = "TIRO CURTO";
    let headline = "Giro rápido em zona de alta densidade";
    let instruction =
      "Priorize corridas curtas (2 a 5 km) com embarque rápido para girar faturamento/hora.";
    let avoidNote = "Evite extremos sem dinâmica.";

    if (hour === 5 || hour === 6) {
      focusZoneId = "centro-rita-maria";
      strategyMode = hasComfort ? "COMFORT PRIORITÁRIO" : "TIRO LONGO";
      headline = ritaWave
        ? "Chegadas na Rodoviária Rita Maria (sem trânsito)"
        : "Primeiros deslocamentos e conexões";
      instruction =
        "Posicione próximo às pontes/Centro antes das 06h15 para pegar chegadas com malas e corridas médias/longas limpas.";
      avoidNote = "Não fique parado na Av. Paulo Fontes; rode nas transversais.";
    } else if (hour >= 7 && hour <= 9) {
      if (flnWave && hasComfort) {
        focusZoneId = "aeroporto-fln";
        strategyMode = "COMFORT PRIORITÁRIO";
        headline = "Pousos executivos FLN + pico corporativo";
        instruction =
          "Cronos com porta-malas favorece Comfort no FLN e Beira-Mar. Se tocar X barato na saída do pico, recuse.";
      } else {
        focusZoneId = "kobrasol-campinas";
        strategyMode = "TIRO CURTO";
        headline = "Pico da manhã: fique do seu lado da ponte";
        instruction =
          "Trave no eixo Continente (Kobrasol/Estreito) ou Ilha Central (Centro/Trindade) para não perder 40 min na ponte.";
      }
      avoidNote =
        "Evite cruzar Ponte Pedro Ivo sentido Ilha entre 07h30 e 09h15 sem tarifa compensatória.";
    } else if (hour === 10 || hour === 11) {
      focusZoneId = "beira-mar-norte";
      strategyMode = "TIRO LONGO";
      headline = "Janela de vale: busque corridas médias/longas";
      instruction = isRentedMarginal
        ? "Como seu carro é alugado (manutenção zero), corridas médias/longas bem pagas rumo a Norte/Lagoa/Campeche mantêm caixa girando."
        : "Aceite corridas longas apenas com retorno garantido ou acima da meta mínima/km.";
      avoidNote = "Evite Pântano do Sul/Biguaçu sem valor extra de retorno.";
    } else if (hour === 12 || hour === 13) {
      focusZoneId = "trindade-ufsc";
      strategyMode = "TIRO CURTO";
      headline = "Almoço UFSC / Trindade / Centro";
      instruction =
        "Giro rápido de corridas curtas entre UFSC, Itacorubi, Centro e Beira-Mar.";
      avoidNote = "Não saia da região central para corridas longas baratas.";
    } else if (hour >= 14 && hour <= 16) {
      focusZoneId = flnWave ? "aeroporto-fln" : "centro-rita-maria";
      strategyMode = hasComfort ? "COMFORT PRIORITÁRIO" : "TIRO LONGO";
      headline = "Ondas de tarde: FLN + Rodoviária Rita Maria";
      instruction =
        "Antes do caos das 17h30, aproveite a janela da Rita Maria e pousos da tarde no FLN para faturar longo sem trânsito travado.";
      avoidNote = "A partir de 16h30, evite ficar preso longe do retorno.";
    } else if (hour >= 17 && hour <= 19) {
      focusZoneId = "trindade-ufsc";
      strategyMode = "TIRO CURTO";
      headline = "Hora do rush: proibido ficar preso na ponte ou SC-401";
      instruction =
        "Escolha um lado (Ilha Central ou Kobrasol/Estreito) e faça apenas tiro curto de alta demanda. Chuva dispara dinâmica.";
      avoidNote =
        "Perigo máximo na saída da Ilha pela Colombo Salles e na SC-401 sentido Norte.";
    } else if (hour === 20 || hour === 21) {
      focusZoneId = eventWave ? eventWave.zoneId : "beira-mar-norte";
      strategyMode = hasComfort ? "COMFORT PRIORITÁRIO" : "TIRO CURTO";
      headline = "Jantar, Coqueiros/Beira-Mar + Pousos Noturnos";
      instruction =
        "Trânsito alivia e a noite aquece: Rita Maria (pico noite), FLN e corredores gastronômicos pagam bem.";
      avoidNote = "Evite áreas residenciais afastadas após 21h.";
    } else {
      focusZoneId = eventWave ? eventWave.zoneId : "aeroporto-fln";
      strategyMode = eventWave ? "TIRO CURTO" : "COMFORT PRIORITÁRIO";
      headline = eventWave
        ? `Saída de evento: ${eventWave.title}`
        : "Pousos noturnos FLN + saída de bares";
      instruction = eventWave
        ? `Aproxime 15-20 min antes de ${formatHourDecimal(eventWave.peakExitHour)} para capturar dinâmica forte.`
        : "Foque em FLN, Lagoa, Coqueiros ou Centro onde a dinâmica compensa menos oferta de carros.";
      avoidNote = "Recuse chamadas de 99Pop/UberX longas sem dinâmica em horário nobre.";
    }

    if (weather === "heavy_rain") {
      instruction = `[CHUVA FORTE] ${instruction} Exija +25% no valor/km e evite pontos de alagamento (SC-401/Campeche).`;
    } else if (weather === "light_rain") {
      instruction = `[CHUVA LEVE] Demanda subindo! ${instruction}`;
    }

    const zone = getMicrozoneById(focusZoneId);

    return {
      hour,
      label: `${String(hour).padStart(2, "0")}:00`,
      focusZoneId,
      focusZoneName: zone.name,
      strategyMode,
      headline,
      instruction,
      avoidNote,
      activeWaves,
    };
  });
}

export interface CockpitGuidance {
  directive: HourlyDirective;
  upcomingWaves: ReturnType<typeof getActiveAndUpcomingWaves>;
  voiceScript: string;
  hotZonesNow: Array<{ id: string; name: string; score: number; idealMode: string }>;
  kmPacingMessage: string;
}

export function getCockpitGuidance(
  profile: DriverProfile,
  waves: DemandWave[],
  currentHour: number,
  weather: WeatherCondition,
  currentZoneId: string,
  shiftSummary: ShiftSummary
): CockpitGuidance {
  const timeline = generateDailyTimeline(profile, waves, weather);
  const hourFloor = Math.floor(((currentHour % 24) + 24) % 24);
  const directive =
    timeline.find((d) => d.hour === hourFloor) ??
    timeline[0];

  const upcomingWaves = getActiveAndUpcomingWaves(waves, currentHour);
  const nextWave = upcomingWaves[0];
  const currentZone = getMicrozoneById(currentZoneId);

  const kmLeft = Math.max(0, profile.dailyKmTarget - shiftSummary.totalKm);
  const kmPacingMessage =
    shiftSummary.breakEvenRemainingBrl > 0
      ? `Faltam R$ ${shiftSummary.breakEvenRemainingBrl.toFixed(0)} para quitar o custo fixo do dia. Restam ${kmLeft.toFixed(0)} km da meta.`
      : `Custo fixo quitado! Lucro puro ativo. Restam ${kmLeft.toFixed(0)} km da meta diária.`;

  const voiceWavePart = nextWave
    ? nextWave.minutesToPeak > 0
      ? `Faltam ${nextWave.minutesToPeak} minutos para o pico em ${nextWave.zoneName}.`
      : `Onda ativa agora em ${nextWave.zoneName}.`
    : `Foque em ${directive.focusZoneName}.`;

  const voiceScript = `Modo ${directive.strategyMode} ativo. Você está em ${currentZone.name}. ${voiceWavePart} ${
    shiftSummary.breakEvenRemainingBrl > 0
      ? `Faltam ${Math.ceil(shiftSummary.breakEvenRemainingBrl)} reais para virar para o lucro.`
      : `Custo fixo pago, turno no lucro líquido.`
  }`;

  const hotZonesNow = FLORIPA_MICROZONES.map((z) => {
    let score = z.returnIndex;
    if (z.shortRideHotHours.includes(hourFloor)) score += 12;
    if (z.longRideHotHours.includes(hourFloor)) score += 8;
    if (
      profile.vehicle.enabledCategories.includes("uber_comfort") &&
      z.comfortAffinity >= 85
    ) {
      score += 8;
    }
    if (z.peakTrafficHours.includes(hourFloor)) {
      score -= Math.round(z.bridgePenaltyRisk * 0.2);
    }
    if (nextWave && nextWave.zoneId === z.id) score += 20;
    return {
      id: z.id,
      name: z.name,
      score: Math.min(100, Math.max(10, score)),
      idealMode: z.idealMode,
    };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return {
    directive,
    upcomingWaves,
    voiceScript,
    hotZonesNow,
    kmPacingMessage,
  };
}
