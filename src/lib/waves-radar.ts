import type { DemandWave } from "./types";

export const BASE_FLORIPA_WAVES: DemandWave[] = [
  {
    id: "rita-maria-onda-madrugada",
    sourceType: "bus_rita_maria",
    title: "Rodoviária Rita Maria • Onda Interestadual (SP/PR/RS)",
    zoneId: "centro-rita-maria",
    zoneName: "Centro / Rodoviária Rita Maria",
    startHour: 5.75, // 05:45
    peakExitHour: 6.33, // 06:20
    endHour: 7.5, // 07:30
    intensity: "high",
    highwayDelayMinutes: 10,
    recommendedMode: "comfort_priority",
    recommendedCategories: ["uber_comfort", "99_plus", "uber_x"],
    crowdNote:
      "Chegada concentrada de ônibus leito/executivo com malas rumo a bairros da Ilha, hotéis e São José.",
    sourceLabel: "Grade Rita Maria + Fluxo BR-101",
  },
  {
    id: "fln-onda-executiva-manha",
    sourceType: "airport_fln",
    title: "Aeroporto FLN • Onda de Pousos Executivos",
    zoneId: "aeroporto-fln",
    zoneName: "Aeroporto FLN / Carianos",
    startHour: 7.5,
    peakExitHour: 8.5,
    endHour: 10.25,
    intensity: "high",
    highwayDelayMinutes: 0,
    recommendedMode: "comfort_priority",
    recommendedCategories: ["uber_comfort", "99_plus"],
    crowdNote:
      "Pousos de GRU, CGH, VCP e POA. Priorize Uber Comfort aproveitando o porta-malas do Cronos.",
    sourceLabel: "Malha FLN (Zurich Airport)",
  },
  {
    id: "ufsc-saida-almoco",
    sourceType: "university",
    title: "UFSC / Trindade • Pico de Almoço e Troca de Turno",
    zoneId: "trindade-ufsc",
    zoneName: "Trindade / UFSC / Carvoeira",
    startHour: 11.75,
    peakExitHour: 12.15,
    endHour: 13.5,
    intensity: "medium",
    highwayDelayMinutes: 0,
    recommendedMode: "short",
    recommendedCategories: ["uber_x", "99_pop"],
    crowdNote:
      "Giro rápido de corridas curtas (2 a 4 km) entre Trindade, Pantanal, Itacorubi e Centro.",
    sourceLabel: "Calendário UFSC / UDESC",
  },
  {
    id: "rita-maria-onda-tarde",
    sourceType: "bus_rita_maria",
    title: "Rodoviária Rita Maria • Desembarque Meio de Tarde",
    zoneId: "centro-rita-maria",
    zoneName: "Centro / Rodoviária Rita Maria",
    startHour: 14.0,
    peakExitHour: 14.75,
    endHour: 15.75,
    intensity: "medium",
    highwayDelayMinutes: 15,
    recommendedMode: "long",
    recommendedCategories: ["uber_comfort", "uber_x", "99_plus"],
    crowdNote:
      "Horário de vale na cidade: excelente oportunidade para resgatar corrida média/longa com mala.",
    sourceLabel: "Grade Rita Maria + BR-101",
  },
  {
    id: "fln-onda-tarde",
    sourceType: "airport_fln",
    title: "Aeroporto FLN • Janela Tarde",
    zoneId: "aeroporto-fln",
    zoneName: "Aeroporto FLN / Carianos",
    startHour: 14.5,
    peakExitHour: 15.5,
    endHour: 16.75,
    intensity: "medium",
    highwayDelayMinutes: 0,
    recommendedMode: "comfort_priority",
    recommendedCategories: ["uber_comfort", "99_plus"],
    crowdNote: "Chegadas turísticas para Campeche, Lagoa e Norte da Ilha.",
    sourceLabel: "Malha FLN",
  },
  {
    id: "rita-maria-pico-noite",
    sourceType: "bus_rita_maria",
    title: "Rodoviária Rita Maria • Pico Duplo Embarque/Desembarque",
    zoneId: "centro-rita-maria",
    zoneName: "Centro / Rodoviária Rita Maria",
    startHour: 17.75,
    peakExitHour: 19.25,
    endHour: 21.5,
    intensity: "high",
    highwayDelayMinutes: 20,
    recommendedMode: "comfort_priority",
    recommendedCategories: ["uber_comfort", "uber_x", "99_plus"],
    crowdNote:
      "Alto volume na saída do terminal. Se houver retenção na BR-101 Norte, chegadas atrasam ~20 min.",
    sourceLabel: "Grade Rita Maria + BR-101/282",
  },
  {
    id: "fln-onda-noturna",
    sourceType: "airport_fln",
    title: "Aeroporto FLN • Pousos Noturnos (Dinâmica Alta)",
    zoneId: "aeroporto-fln",
    zoneName: "Aeroporto FLN / Carianos",
    startHour: 20.5,
    peakExitHour: 22.0,
    endHour: 23.75,
    intensity: "extreme",
    highwayDelayMinutes: 0,
    recommendedMode: "comfort_priority",
    recommendedCategories: ["uber_comfort", "99_plus", "uber_x"],
    crowdNote:
      "Últimos voos noturnos concentram passageiros cansados; menor oferta de carros eleva o multiplicador.",
    sourceLabel: "Malha FLN",
  },
  {
    id: "evento-arena-opus",
    sourceType: "event",
    title: "Show / Evento • Arena Opus (São José)",
    zoneId: "arena-opus-sao-jose",
    zoneName: "São José Sul / Arena Opus",
    startHour: 20.5,
    peakExitHour: 23.75,
    endHour: 1.5,
    intensity: "extreme",
    highwayDelayMinutes: 0,
    recommendedMode: "short",
    recommendedCategories: ["uber_comfort", "uber_x", "99_plus", "99_pop"],
    crowdNote:
      "Posicione 20 min antes do término perto da saída para pegar dinâmica forte rumo a Kobrasol/Centro.",
    sourceLabel: "Agenda Arena Opus / Sympla / Blueticket",
  },
  {
    id: "evento-jurere-night",
    sourceType: "event",
    title: "Festa / Sunset • Jurerê Internacional (P12 / Stage)",
    zoneId: "jurere",
    zoneName: "Jurerê / Jurerê Internacional",
    startHour: 18.0,
    peakExitHour: 22.5,
    endHour: 2.5,
    intensity: "high",
    highwayDelayMinutes: 0,
    recommendedMode: "comfort_priority",
    recommendedCategories: ["uber_comfort", "99_plus"],
    crowdNote:
      "Saída de festas em Jurerê paga muito bem no Comfort sentido Centro/Beira-Mar ou SC-401.",
    sourceLabel: "Agenda Jurerê / Ingresso Nacional / ShotGun",
  },
];

export function formatHourDecimal(hourDec: number): string {
  const normalized = ((hourDec % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function isWaveActiveOrApproaching(
  wave: DemandWave,
  currentHour: number,
  lookaheadHours = 0.75
): { status: "active" | "approaching" | "idle"; minutesToPeak: number } {
  const adjustedStart = wave.startHour + wave.highwayDelayMinutes / 60;
  const adjustedPeak = wave.peakExitHour + wave.highwayDelayMinutes / 60;
  const adjustedEnd = wave.endHour + wave.highwayDelayMinutes / 60;

  // Handle overnight wrap (e.g. 23:45 to 01:30)
  const effectiveEnd = adjustedEnd < adjustedStart ? adjustedEnd + 24 : adjustedEnd;
  const effectiveHour =
    currentHour < adjustedStart && effectiveEnd > 24
      ? currentHour + 24
      : currentHour;

  if (effectiveHour >= adjustedStart && effectiveHour <= effectiveEnd) {
    return {
      status: "active",
      minutesToPeak: Math.round((adjustedPeak - effectiveHour) * 60),
    };
  }

  const diffHours = adjustedStart - effectiveHour;
  if (diffHours > 0 && diffHours <= lookaheadHours) {
    return {
      status: "approaching",
      minutesToPeak: Math.round((adjustedPeak - effectiveHour) * 60),
    };
  }

  return { status: "idle", minutesToPeak: 999 };
}

export function getActiveAndUpcomingWaves(
  waves: DemandWave[],
  currentHour: number
): Array<DemandWave & { status: "active" | "approaching"; minutesToPeak: number }> {
  const list: Array<
    DemandWave & { status: "active" | "approaching"; minutesToPeak: number }
  > = [];

  for (const w of waves) {
    const check = isWaveActiveOrApproaching(w, currentHour, 1.0);
    if (check.status !== "idle") {
      list.push({
        ...w,
        status: check.status,
        minutesToPeak: check.minutesToPeak,
      });
    }
  }

  return list.sort((a, b) => Math.abs(a.minutesToPeak) - Math.abs(b.minutesToPeak));
}
