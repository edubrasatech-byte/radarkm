import type { MacroRegion, Microzone } from "./types";

function makeHexPolygon(
  lng: number,
  lat: number,
  rx: number,
  ry: number
): [number, number][] {
  return [
    [lng - rx, lat],
    [lng - rx * 0.5, lat + ry],
    [lng + rx * 0.5, lat + ry],
    [lng + rx, lat],
    [lng + rx * 0.5, lat - ry],
    [lng - rx * 0.5, lat - ry],
    [lng - rx, lat],
  ];
}

export const FLORIPA_MICROZONES: Microzone[] = [
  {
    id: "centro-rita-maria",
    name: "Centro / Rodoviária Rita Maria",
    macroRegion: "Ilha Centro",
    center: [-48.554, -27.596],
    polygon: makeHexPolygon(-48.554, -27.596, 0.012, 0.009),
    returnIndex: 94,
    bridgePenaltyRisk: 85,
    idealMode: "short",
    comfortAffinity: 82,
    peakTrafficHours: [7, 8, 12, 17, 18, 19],
    shortRideHotHours: [7, 8, 9, 12, 13, 17, 18, 19],
    longRideHotHours: [5, 6, 20, 21, 22],
    tacticalTip:
      "Ponto pivô entre Ilha e Continente. Nas ondas da Rita Maria (06h e 18h-21h), priorize Comfort por causa de malas.",
    cautionNote:
      "Evite esperar parado na Av. Paulo Fontes; posicione nas transversais 10 min antes da onda.",
  },
  {
    id: "beira-mar-norte",
    name: "Beira-Mar Norte / Agronômica",
    macroRegion: "Ilha Centro",
    center: [-48.545, -27.581],
    polygon: makeHexPolygon(-48.545, -27.581, 0.014, 0.009),
    returnIndex: 92,
    bridgePenaltyRisk: 60,
    idealMode: "balanced",
    comfortAffinity: 95,
    peakTrafficHours: [7, 8, 17, 18, 19],
    shortRideHotHours: [8, 9, 12, 19, 20, 21, 22],
    longRideHotHours: [6, 7, 14, 15, 23],
    tacticalTip:
      "Alta concentração de Uber Comfort (hotéis, clínicas e executivos). Excelente para manter R$/km alto.",
  },
  {
    id: "trindade-ufsc",
    name: "Trindade / UFSC / Carvoeira",
    macroRegion: "Ilha Centro",
    center: [-48.522, -27.597],
    polygon: makeHexPolygon(-48.522, -27.597, 0.014, 0.01),
    returnIndex: 90,
    bridgePenaltyRisk: 40,
    idealMode: "short",
    comfortAffinity: 64,
    peakTrafficHours: [7, 8, 12, 18, 19],
    shortRideHotHours: [7, 8, 11, 12, 13, 18, 19, 21, 22],
    longRideHotHours: [14, 15, 23],
    tacticalTip:
      "Rei do Tiro Curto! Giro muito rápido entre Trindade, Pantanal, Santa Mônica e Centro.",
  },
  {
    id: "itacorubi-udesc",
    name: "Itacorubi / Santa Mônica / UDESC",
    macroRegion: "Ilha Centro",
    center: [-48.504, -27.585],
    polygon: makeHexPolygon(-48.504, -27.585, 0.014, 0.01),
    returnIndex: 86,
    bridgePenaltyRisk: 45,
    idealMode: "balanced",
    comfortAffinity: 80,
    peakTrafficHours: [7, 8, 17, 18, 19],
    shortRideHotHours: [8, 12, 18, 19, 22],
    longRideHotHours: [10, 14, 15, 20],
    tacticalTip:
      "Boa mistura corporativa (ACATE/Fiesc/Shopping Villa Romana) com universitários. Comfort toca forte.",
  },
  {
    id: "costeira-saco-limoes",
    name: "Costeira / Saco dos Limões",
    macroRegion: "Ilha Centro",
    center: [-48.533, -27.625],
    polygon: makeHexPolygon(-48.533, -27.625, 0.013, 0.01),
    returnIndex: 72,
    bridgePenaltyRisk: 55,
    idealMode: "balanced",
    comfortAffinity: 55,
    peakTrafficHours: [7, 8, 17, 18],
    shortRideHotHours: [7, 8, 18],
    longRideHotHours: [6, 14, 21],
    tacticalTip:
      "Corredor rápido entre Centro e Aeroporto pelo Túnel Antonieta de Barros.",
    cautionNote: "Atenção a ruas estreitas de morro no lado leste; confira endereço exato.",
  },
  {
    id: "aeroporto-fln",
    name: "Aeroporto FLN / Carianos",
    macroRegion: "Ilha Sul",
    center: [-48.546, -27.67],
    polygon: makeHexPolygon(-48.546, -27.67, 0.018, 0.012),
    returnIndex: 82,
    bridgePenaltyRisk: 35,
    idealMode: "long",
    comfortAffinity: 98,
    peakTrafficHours: [8, 18, 21],
    shortRideHotHours: [],
    longRideHotHours: [7, 8, 9, 14, 15, 20, 21, 22, 23],
    tacticalTip:
      "Zona de ouro do Cronos (porta-malas 525L + Comfort). Mire ondas de pouso e evite fila longa se houver poucos voos.",
  },
  {
    id: "campeche-rio-tavares",
    name: "Campeche / Rio Tavares",
    macroRegion: "Ilha Sul",
    center: [-48.494, -27.674],
    polygon: makeHexPolygon(-48.494, -27.674, 0.019, 0.015),
    returnIndex: 76,
    bridgePenaltyRisk: 50,
    idealMode: "long",
    comfortAffinity: 82,
    peakTrafficHours: [7, 8, 17, 18, 19],
    shortRideHotHours: [8, 18, 20],
    longRideHotHours: [6, 9, 10, 14, 15, 21],
    tacticalTip:
      "Ótima saída para FLN e Centro. Em horário de pico na SC-405, exija R$/km mais alto para compensar tempo.",
  },
  {
    id: "lagoa-conceicao",
    name: "Lagoa da Conceição",
    macroRegion: "Ilha Leste",
    center: [-48.462, -27.603],
    polygon: makeHexPolygon(-48.462, -27.603, 0.018, 0.014),
    returnIndex: 74,
    bridgePenaltyRisk: 35,
    idealMode: "balanced",
    comfortAffinity: 84,
    peakTrafficHours: [8, 17, 18, 19],
    shortRideHotHours: [19, 20, 21, 22, 23, 0],
    longRideHotHours: [9, 10, 14, 15],
    tacticalTip:
      "Forte à noite em bares/restaurantes e nos fins de semana. Cuidado com retorno lento pelo Morro da Lagoa no pico.",
  },
  {
    id: "sul-ilha-extremo",
    name: "Ribeirão / Armação / Pântano do Sul",
    macroRegion: "Ilha Sul",
    center: [-48.532, -27.745],
    polygon: makeHexPolygon(-48.532, -27.745, 0.024, 0.018),
    returnIndex: 38,
    bridgePenaltyRisk: 30,
    idealMode: "avoid_peak",
    comfortAffinity: 60,
    peakTrafficHours: [17, 18],
    shortRideHotHours: [],
    longRideHotHours: [11, 15],
    tacticalTip:
      "Retorno baixo fora de temporada ou à noite. Só aceite corrida longa para cá se pagar retorno no valor.",
    cautionNote: "Alto risco de voltar batendo lata até o Campeche/Aeroporto.",
  },
  {
    id: "sc401-saco-grande",
    name: "SC-401 / Saco Grande / ACATE",
    macroRegion: "Ilha Norte",
    center: [-48.5, -27.542],
    polygon: makeHexPolygon(-48.5, -27.542, 0.016, 0.012),
    returnIndex: 78,
    bridgePenaltyRisk: 65,
    idealMode: "balanced",
    comfortAffinity: 88,
    peakTrafficHours: [7, 8, 9, 17, 18, 19],
    shortRideHotHours: [12, 18, 19],
    longRideHotHours: [10, 14, 15, 20],
    tacticalTip:
      "Polo tech (Square SC / ACATE) e Primavera Garden. Excelente Comfort corporativo às 18h-20h.",
    cautionNote: "Chuva trava a SC-401 rapidamente; monitore tempo estimado.",
  },
  {
    id: "jurere",
    name: "Jurerê / Jurerê Internacional",
    macroRegion: "Ilha Norte",
    center: [-48.494, -27.442],
    polygon: makeHexPolygon(-48.494, -27.442, 0.018, 0.013),
    returnIndex: 70,
    bridgePenaltyRisk: 40,
    idealMode: "long",
    comfortAffinity: 96,
    peakTrafficHours: [17, 18, 19],
    shortRideHotHours: [21, 22, 23, 0, 1, 2],
    longRideHotHours: [9, 10, 11, 14, 15],
    tacticalTip:
      "Público premium. Em dias de Stage Music Park / P12, saída dá dinâmica explosiva no Comfort.",
  },
  {
    id: "canasvieiras",
    name: "Canasvieiras",
    macroRegion: "Ilha Norte",
    center: [-48.458, -27.432],
    polygon: makeHexPolygon(-48.458, -27.432, 0.016, 0.012),
    returnIndex: 68,
    bridgePenaltyRisk: 40,
    idealMode: "balanced",
    comfortAffinity: 75,
    peakTrafficHours: [17, 18, 19],
    shortRideHotHours: [19, 20, 21, 22],
    longRideHotHours: [8, 9, 10, 14],
    tacticalTip:
      "Boa demanda local e retorno para Centro/FLN de manhã. Evite ficar preso no verão sem dinâmica.",
  },
  {
    id: "ingleses",
    name: "Ingleses / Rio Vermelho",
    macroRegion: "Ilha Norte",
    center: [-48.404, -27.438],
    polygon: makeHexPolygon(-48.404, -27.438, 0.022, 0.015),
    returnIndex: 64,
    bridgePenaltyRisk: 45,
    idealMode: "long",
    comfortAffinity: 66,
    peakTrafficHours: [7, 8, 17, 18, 19],
    shortRideHotHours: [7, 8, 19, 20],
    longRideHotHours: [6, 9, 10, 14, 15],
    tacticalTip:
      "Gera corridas longas boas sentido Centro/SC-401 pela manhã; no fim da tarde atenção à SC-403.",
  },
  {
    id: "estreito-balneario",
    name: "Estreito / Balneário",
    macroRegion: "Continente",
    center: [-48.58, -27.584],
    polygon: makeHexPolygon(-48.58, -27.584, 0.014, 0.01),
    returnIndex: 88,
    bridgePenaltyRisk: 88,
    idealMode: "short",
    comfortAffinity: 76,
    peakTrafficHours: [7, 8, 17, 18, 19],
    shortRideHotHours: [7, 8, 9, 12, 18, 19, 20],
    longRideHotHours: [6, 10, 14, 22],
    tacticalTip:
      "Melhor base continental colada nas pontes. Ótimo para pescar saídas da Rita Maria ou girar no Continente.",
  },
  {
    id: "coqueiros-itaguacu",
    name: "Coqueiros / Itaguaçu",
    macroRegion: "Continente",
    center: [-48.584, -27.606],
    polygon: makeHexPolygon(-48.584, -27.606, 0.014, 0.01),
    returnIndex: 82,
    bridgePenaltyRisk: 78,
    idealMode: "balanced",
    comfortAffinity: 86,
    peakTrafficHours: [7, 8, 18, 19],
    shortRideHotHours: [19, 20, 21, 22, 23],
    longRideHotHours: [7, 10, 14],
    tacticalTip:
      "Via Gastronômica de Coqueiros bomba à noite (jantar/bares) com bom Comfort e retorno fácil para Kobrasol/Centro.",
  },
  {
    id: "kobrasol-campinas",
    name: "Kobrasol / Campinas",
    macroRegion: "São José",
    center: [-48.613, -27.596],
    polygon: makeHexPolygon(-48.613, -27.596, 0.015, 0.011),
    returnIndex: 91,
    bridgePenaltyRisk: 65,
    idealMode: "short",
    comfortAffinity: 78,
    peakTrafficHours: [7, 8, 12, 17, 18, 19],
    shortRideHotHours: [7, 8, 9, 11, 12, 17, 18, 19, 20, 21],
    longRideHotHours: [5, 6, 14, 15, 22],
    tacticalTip:
      "Motor de Tiro Curto no Continente! Sempre toca rápido entre Campinas, Kobrasol, Barreiros e Itaguaçu.",
  },
  {
    id: "barreiros-serraria",
    name: "Barreiros / Serraria",
    macroRegion: "São José",
    center: [-48.616, -27.564],
    polygon: makeHexPolygon(-48.616, -27.564, 0.017, 0.012),
    returnIndex: 75,
    bridgePenaltyRisk: 55,
    idealMode: "balanced",
    comfortAffinity: 60,
    peakTrafficHours: [7, 8, 17, 18, 19],
    shortRideHotHours: [7, 8, 18, 19],
    longRideHotHours: [6, 10, 14],
    tacticalTip:
      "Bom fluxo residencial e comercial pela Leoberto Leal; ótimo acesso à BR-101 e Kobrasol.",
  },
  {
    id: "arena-opus-sao-jose",
    name: "São José Sul / Arena Opus",
    macroRegion: "São José",
    center: [-48.668, -27.606],
    polygon: makeHexPolygon(-48.668, -27.606, 0.018, 0.014),
    returnIndex: 56,
    bridgePenaltyRisk: 40,
    idealMode: "avoid_peak",
    comfortAffinity: 72,
    peakTrafficHours: [7, 8, 18, 23, 0, 1],
    shortRideHotHours: [23, 0, 1, 2],
    longRideHotHours: [14, 23, 0, 1],
    tacticalTip:
      "Em dia comum, demanda moderada; em noite de show na Arena Opus vira mina de ouro na saída!",
  },
  {
    id: "palhoca-pedra-branca",
    name: "Palhoça / Pagani / Pedra Branca",
    macroRegion: "Palhoça",
    center: [-48.678, -27.643],
    polygon: makeHexPolygon(-48.678, -27.643, 0.022, 0.016),
    returnIndex: 62,
    bridgePenaltyRisk: 50,
    idealMode: "long",
    comfortAffinity: 74,
    peakTrafficHours: [7, 8, 17, 18, 19],
    shortRideHotHours: [18, 19, 20, 21],
    longRideHotHours: [6, 7, 10, 14, 15],
    tacticalTip:
      "Passeio Pedra Branca e Shopping ViaCatarina sustentam bem o giro. Fora disso, use filtro rumo a Kobrasol/Ilha.",
  },
  {
    id: "biguacu",
    name: "Biguaçu",
    macroRegion: "Biguaçu",
    center: [-48.655, -27.495],
    polygon: makeHexPolygon(-48.655, -27.495, 0.02, 0.015),
    returnIndex: 48,
    bridgePenaltyRisk: 45,
    idealMode: "avoid_peak",
    comfortAffinity: 52,
    peakTrafficHours: [7, 8, 17, 18],
    shortRideHotHours: [7, 18],
    longRideHotHours: [6, 14],
    tacticalTip:
      "Retorno mais lento. Aceite só se o valor por km cobrir eventual retorno até Barreiros/Kobrasol.",
  },
];

const ISLAND_REGIONS = new Set<MacroRegion>([
  "Ilha Centro",
  "Ilha Leste",
  "Ilha Sul",
  "Ilha Norte",
]);

export function getMicrozoneById(id: string): Microzone {
  return (
    FLORIPA_MICROZONES.find((z) => z.id === id) ?? FLORIPA_MICROZONES[0]
  );
}

function pointInPolygon(
  lng: number,
  lat: number,
  polygon: [number, number][]
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function findMicrozoneByCoords(
  lng: number,
  lat: number
): { zone: Microzone; exactPolygonMatch: boolean; distanceKm: number } {
  for (const z of FLORIPA_MICROZONES) {
    if (pointInPolygon(lng, lat, z.polygon)) {
      return { zone: z, exactPolygonMatch: true, distanceKm: 0 };
    }
  }

  let closest = FLORIPA_MICROZONES[0];
  let bestDistSq = Infinity;
  for (const z of FLORIPA_MICROZONES) {
    const dLng = lng - z.center[0];
    const dLat = lat - z.center[1];
    const dSq = dLng * dLng + dLat * dLat;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      closest = z;
    }
  }

  const approxKm = Math.round(Math.sqrt(bestDistSq) * 111 * 10) / 10;
  return { zone: closest, exactPolygonMatch: false, distanceKm: approxKm };
}

const ZONE_KEYWORDS: Array<{ zoneId: string; keywords: string[] }> = [
  { zoneId: "centro-rita-maria", keywords: ["centro", "rita maria", "rodoviaria", "paulo fontes", "ticen"] },
  { zoneId: "beira-mar-norte", keywords: ["beira-mar", "beira mar", "agronomica", "bocaiuva"] },
  { zoneId: "trindade-ufsc", keywords: ["trindade", "ufsc", "carvoeira", "pantanal", "serrinha"] },
  { zoneId: "itacorubi-udesc", keywords: ["itacorubi", "santa monica", "udesc", "corrego grande", "joao paulo"] },
  { zoneId: "costeira-saco-limoes", keywords: ["costeira", "saco dos limoes"] },
  { zoneId: "aeroporto-fln", keywords: ["aeroporto", "hercilio luz", "fln", "carianos"] },
  { zoneId: "campeche-rio-tavares", keywords: ["campeche", "rio tavares", "morro das pedras"] },
  { zoneId: "lagoa-conceicao", keywords: ["lagoa", "barra da lagoa", "mole", "joaquina"] },
  { zoneId: "sul-ilha-extremo", keywords: ["ribeirao", "armacao", "pantano", "tapera", "acores", "matadeiro"] },
  { zoneId: "sc401-saco-grande", keywords: ["sc-401", "sc 401", "saco grande", "acate", "monte verde", "square"] },
  { zoneId: "jurere", keywords: ["jurere", "p12", "stage", "daniela"] },
  { zoneId: "canasvieiras", keywords: ["canasvieiras", "cachoeira", "ponta das canas"] },
  { zoneId: "ingleses", keywords: ["ingleses", "rio vermelho", "santinho"] },
  { zoneId: "estreito-balneario", keywords: ["estreito", "balneario", "canto", "jardim atlantico"] },
  { zoneId: "coqueiros-itaguacu", keywords: ["coqueiros", "itaguacu", "bom abrigo"] },
  { zoneId: "kobrasol-campinas", keywords: ["kobrasol", "campinas", "praia comprida"] },
  { zoneId: "barreiros-serraria", keywords: ["barreiros", "serraria", "areias", "rocado", "potecas"] },
  { zoneId: "arena-opus-sao-jose", keywords: ["arena opus", "sertao do maruim", "forquilhinha", "picadas"] },
  { zoneId: "palhoca-pedra-branca", keywords: ["palhoca", "pagani", "pedra branca", "ponte do imaruim", "passeio"] },
  { zoneId: "biguacu", keywords: ["biguacu", "fundos", "jardim janaina"] },
];

export function matchMicrozoneByText(text: string): Microzone | null {
  const normalized = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  for (const entry of ZONE_KEYWORDS) {
    if (entry.keywords.some((kw) => normalized.includes(kw))) {
      return getMicrozoneById(entry.zoneId);
    }
  }
  return null;
}

export function isIslandZone(zone: Microzone): boolean {
  return ISLAND_REGIONS.has(zone.macroRegion);
}

export function crossesBridge(
  originZoneId: string,
  destinationZoneId: string
): boolean {
  const origin = getMicrozoneById(originZoneId);
  const dest = getMicrozoneById(destinationZoneId);
  return isIslandZone(origin) !== isIslandZone(dest);
}

export function getBridgeBottleneckFactor(
  originZoneId: string,
  destinationZoneId: string,
  hourOfDay: number
): { crosses: boolean; direction: "into_island" | "out_island" | "none"; penaltyPct: number } {
  const origin = getMicrozoneById(originZoneId);
  const dest = getMicrozoneById(destinationZoneId);
  const originIsland = isIslandZone(origin);
  const destIsland = isIslandZone(dest);

  if (originIsland === destIsland) {
    return { crosses: false, direction: "none", penaltyPct: 0 };
  }

  const h = Math.floor(hourOfDay);
  if (!originIsland && destIsland) {
    // Entrando na Ilha pela Ponte Pedro Ivo (pico forte manhã 7h-9h e fim de tarde 17h-19h)
    const heavy = h >= 7 && h <= 9 ? 28 : h >= 17 && h <= 19 ? 18 : 6;
    return { crosses: true, direction: "into_island", penaltyPct: heavy };
  }

  // Saindo da Ilha pela Colombo Salles (pico brutal 17h-19h30)
  const heavy = h >= 17 && h <= 19 ? 32 : h === 12 || h === 16 ? 15 : 6;
  return { crosses: true, direction: "out_island", penaltyPct: heavy };
}

export function zonesToGeoJSON(zones: Microzone[]) {
  return {
    type: "FeatureCollection" as const,
    features: zones.map((z) => ({
      type: "Feature" as const,
      id: z.id,
      properties: {
        id: z.id,
        name: z.name,
        macroRegion: z.macroRegion,
        returnIndex: z.returnIndex,
        bridgePenaltyRisk: z.bridgePenaltyRisk,
        idealMode: z.idealMode,
        comfortAffinity: z.comfortAffinity,
      },
      geometry: {
        type: "Polygon" as const,
        coordinates: [z.polygon],
      },
    })),
  };
}
