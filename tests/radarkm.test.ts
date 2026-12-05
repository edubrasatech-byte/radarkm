import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateEconomics,
  computeShiftSummary,
  DEFAULT_DRIVER_PROFILE,
  VEHICLE_PRESETS,
} from "../src/lib/economics";
import {
  crossesBridge,
  findMicrozoneByCoords,
  getBridgeBottleneckFactor,
  matchMicrozoneByText,
} from "../src/lib/floripa-zones";
import { scoreRideOffer } from "../src/lib/ride-scorer";
import { generateDailyTimeline } from "../src/lib/strategy";
import {
  BASE_FLORIPA_WAVES,
  isWaveActiveOrApproaching,
} from "../src/lib/waves-radar";

test("Cronos 1.3 alugado calcula custo fixo diário e manutenção zero", () => {
  const econ = calculateEconomics(DEFAULT_DRIVER_PROFILE);
  assert.equal(econ.wearCostPerKmBrl, 0);
  assert.equal(econ.marginalOnlyStrategy, true);
  // 790 / 7 + 120 / (7 * 4.33) ≈ 116.82
  assert.ok(econ.dailyFixedCostBrl > 112 && econ.dailyFixedCostBrl < 120);
  // 4.29 / 10.5 ≈ 0.41
  assert.equal(econ.fuelCostPerKmBrl, 0.41);
  assert.equal(econ.variableCostPerKmBrl, 0.41);
});

test("Motor adapta automaticamente ao trocar de alugado para carro próprio", () => {
  const ownedPreset = VEHICLE_PRESETS.find((p) => p.key === "proprio-gasolina")!;
  const ownedProfile = {
    ...DEFAULT_DRIVER_PROFILE,
    ...ownedPreset.profilePatch,
    vehicle: ownedPreset.profilePatch.vehicle,
  };
  const econ = calculateEconomics(ownedProfile);
  assert.equal(econ.marginalOnlyStrategy, false);
  assert.ok(econ.wearCostPerKmBrl > 0.3);
  assert.ok(econ.variableCostPerKmBrl > econ.fuelCostPerKmBrl);
});

test("Shift summary rastreia break-even e meta de 300 km", () => {
  const shift = computeShiftSummary(DEFAULT_DRIVER_PROFILE, [
    {
      id: "r1",
      platform: "uber_comfort",
      originZoneId: "aeroporto-fln",
      destinationZoneId: "jurere",
      fareBrl: 98,
      pickupKm: 1.2,
      tripKm: 34,
      durationMinutes: 42,
      variableCostBrl: 14.43,
      netContributionBrl: 83.57,
      verdict: "green",
      score: 90,
      recordedAt: new Date().toISOString(),
    },
    {
      id: "r2",
      platform: "uber_comfort",
      originZoneId: "jurere",
      destinationZoneId: "centro-rita-maria",
      fareBrl: 55,
      pickupKm: 1.0,
      tripKm: 22,
      durationMinutes: 30,
      variableCostBrl: 9.43,
      netContributionBrl: 45.57,
      verdict: "green",
      score: 84,
      recordedAt: new Date().toISOString(),
    },
  ]);

  assert.equal(shift.ridesCount, 2);
  assert.equal(shift.totalKm, 58.2);
  // Contribuição líquida 129.14 > fixo ~116.82 -> já virou para lucro positivo!
  assert.ok(shift.trueNetProfitBrl > 0);
  assert.equal(shift.breakEvenRemainingBrl, 0);
  assert.equal(shift.breakEvenProgressPct, 100);
});

test("Ponte Pedro Ivo/Colombo Salles aplica penalidade em horário de pico", () => {
  assert.equal(crossesBridge("centro-rita-maria", "kobrasol-campinas"), true);
  assert.equal(crossesBridge("centro-rita-maria", "trindade-ufsc"), false);

  const eveningOut = getBridgeBottleneckFactor(
    "centro-rita-maria",
    "estreito-balneario",
    18
  );
  assert.equal(eveningOut.crosses, true);
  assert.equal(eveningOut.direction, "out_island");
  assert.ok(eveningOut.penaltyPct >= 25);
});

test("Ondas da Rodoviária Rita Maria e FLN detectam janelas ativas", () => {
  const ritaMorning = BASE_FLORIPA_WAVES.find(
    (w) => w.id === "rita-maria-onda-madrugada"
  )!;
  const check = isWaveActiveOrApproaching(ritaMorning, 6.25);
  assert.equal(check.status, "active");

  const arenaNight = BASE_FLORIPA_WAVES.find(
    (w) => w.id === "evento-arena-opus"
  )!;
  const checkOvernight = isWaveActiveOrApproaching(arenaNight, 0.5);
  assert.equal(checkOvernight.status, "active");
});

test("Scorer aprova Comfort FLN->Jurerê e reprova corrida ruim para Pântano do Sul", () => {
  const goodOffer = scoreRideOffer(
    DEFAULT_DRIVER_PROFILE,
    {
      platform: "uber_comfort",
      originZoneId: "aeroporto-fln",
      destinationZoneId: "jurere",
      fareBrl: 105,
      pickupKm: 1.0,
      tripKm: 34,
      durationMinutes: 40,
      hourOfDay: 21.5,
      weather: "clear",
    },
    BASE_FLORIPA_WAVES
  );
  assert.equal(goodOffer.verdict, "green");
  assert.ok(goodOffer.score >= 70);

  const badOffer = scoreRideOffer(
    DEFAULT_DRIVER_PROFILE,
    {
      platform: "99_pop",
      originZoneId: "aeroporto-fln",
      destinationZoneId: "sul-ilha-extremo",
      fareBrl: 30,
      pickupKm: 2.5,
      tripKm: 24,
      durationMinutes: 42,
      hourOfDay: 21.5,
      weather: "heavy_rain",
    },
    BASE_FLORIPA_WAVES
  );
  assert.equal(badOffer.verdict, "red");
  assert.ok(badOffer.opportunityAlert);
});

test("Timeline diária cobre o turno e reage ao clima", () => {
  const timeline = generateDailyTimeline(
    DEFAULT_DRIVER_PROFILE,
    BASE_FLORIPA_WAVES,
    "heavy_rain"
  );
  assert.ok(timeline.length >= 18);
  assert.ok(timeline[0].instruction.includes("CHUVA FORTE"));
});

test("GPS Point-in-Polygon detecta microzonas automaticamente", () => {
  const rita = findMicrozoneByCoords(-48.554, -27.596);
  assert.equal(rita.zone.id, "centro-rita-maria");
  assert.equal(rita.exactPolygonMatch, true);

  const fln = findMicrozoneByCoords(-48.546, -27.67);
  assert.equal(fln.zone.id, "aeroporto-fln");
  assert.equal(fln.exactPolygonMatch, true);

  const kobrasol = findMicrozoneByCoords(-48.613, -27.596);
  assert.equal(kobrasol.zone.id, "kobrasol-campinas");
  assert.equal(kobrasol.exactPolygonMatch, true);
});

test("Match textual de destino identifica bairros da Grande Floripa", () => {
  assert.equal(matchMicrozoneByText("Jurerê Internacional, Florianópolis")?.id, "jurere");
  assert.equal(matchMicrozoneByText("Av. Paulo Fontes - Rodoviária Rita Maria")?.id, "centro-rita-maria");
  assert.equal(matchMicrozoneByText("Rua Lédio João Martins - Kobrasol, São José")?.id, "kobrasol-campinas");
  assert.equal(matchMicrozoneByText("Aeroporto Internacional Hercílio Luz")?.id, "aeroporto-fln");
});
