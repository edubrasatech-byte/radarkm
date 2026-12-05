import type {
  DriverProfile,
  EconomicsBreakdown,
  FuelType,
  PlatformCategory,
  RecordedRide,
  ShiftSummary,
} from "./types";

export const PLATFORM_LABELS: Record<PlatformCategory, string> = {
  uber_x: "UberX",
  uber_comfort: "Uber Comfort",
  uber_black: "Uber Black",
  "99_pop": "99Pop",
  "99_plus": "99Plus",
};

export const FUEL_UNIT_LABELS: Record<FuelType, string> = {
  ethanol: "L",
  gasoline: "L",
  hybrid: "L",
  gnv: "m³",
  electric: "kWh",
};

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  ethanol: "Etanol (Álcool)",
  gasoline: "Gasolina",
  hybrid: "Híbrido (Gasolina)",
  gnv: "GNV",
  electric: "Elétrico",
};

export const DEFAULT_DRIVER_PROFILE: DriverProfile = {
  id: "pilot-eduardo",
  driverName: "Eduardo (Piloto Floripa)",
  citySlug: "grande-florianopolis",
  dailyKmTarget: 300,
  dailyNetProfitTargetBrl: 320,
  minNetBrlPerKm: 1.45,
  minNetBrlPerHour: 42,
  homeZoneId: "kobrasol-campinas",
  voiceAlertsEnabled: true,
  vehicle: {
    id: "cronos-2026-eduardo",
    label: "Fiat Cronos 1.3 Manual (2026)",
    ownershipRegime: "rented",
    fuelType: "ethanol",
    consumptionKmPerUnit: 10.5,
    fuelPriceBrl: 4.29,
    weeklyRentalBrl: 790,
    monthlyFinancingBrl: 0,
    monthlyFixedOverheadBrl: 120, // lavagem/higienização mensal
    workingDaysPerWeek: 7,
    maintenancePerKmBrl: 0,
    tiresPerKmBrl: 0,
    depreciationPerKmBrl: 0,
    enabledCategories: ["uber_x", "uber_comfort", "99_pop", "99_plus"],
    hasLargeTrunk: true,
  },
};

export const VEHICLE_PRESETS: Array<{
  key: string;
  title: string;
  subtitle: string;
  profilePatch: Partial<DriverProfile> & { vehicle: DriverProfile["vehicle"] };
}> = [
  {
    key: "cronos-alugado",
    title: "Cronos 1.3 Manual • Alugado",
    subtitle: "R$ 790/sem • Etanol 10,5 km/L • R$ 0 manutenção",
    profilePatch: {
      dailyKmTarget: 300,
      dailyNetProfitTargetBrl: 320,
      vehicle: DEFAULT_DRIVER_PROFILE.vehicle,
    },
  },
  {
    key: "proprio-gasolina",
    title: "Hatch 1.0 • Próprio Quitado",
    subtitle: "Gasolina 13,5 km/L • Inclui manutenção, pneus e depreciação",
    profilePatch: {
      dailyKmTarget: 220,
      dailyNetProfitTargetBrl: 260,
      vehicle: {
        id: "preset-owned-hatch",
        label: "HB20 / Onix 1.0 (Próprio)",
        ownershipRegime: "owned",
        fuelType: "gasoline",
        consumptionKmPerUnit: 13.5,
        fuelPriceBrl: 6.19,
        weeklyRentalBrl: 0,
        monthlyFinancingBrl: 0,
        monthlyFixedOverheadBrl: 520, // seguro + IPVA + lavagem
        workingDaysPerWeek: 6,
        maintenancePerKmBrl: 0.14,
        tiresPerKmBrl: 0.05,
        depreciationPerKmBrl: 0.22,
        enabledCategories: ["uber_x", "99_pop"],
        hasLargeTrunk: false,
      },
    },
  },
  {
    key: "eletrico-alugado",
    title: "BYD Dolphin Mini • Elétrico",
    subtitle: "7,2 km/kWh • R$ 1,10/kWh • Financiado R$ 2.450/mês",
    profilePatch: {
      dailyKmTarget: 280,
      dailyNetProfitTargetBrl: 340,
      vehicle: {
        id: "preset-byd-electric",
        label: "BYD Dolphin Mini (Elétrico)",
        ownershipRegime: "financed",
        fuelType: "electric",
        consumptionKmPerUnit: 7.2,
        fuelPriceBrl: 1.1,
        weeklyRentalBrl: 0,
        monthlyFinancingBrl: 2450,
        monthlyFixedOverheadBrl: 450,
        workingDaysPerWeek: 6,
        maintenancePerKmBrl: 0.05,
        tiresPerKmBrl: 0.05,
        depreciationPerKmBrl: 0.18,
        enabledCategories: ["uber_x", "uber_comfort", "99_pop", "99_plus"],
        hasLargeTrunk: false,
      },
    },
  },
];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateEconomics(profile: DriverProfile): EconomicsBreakdown {
  const v = profile.vehicle;
  const workingDaysPerWeek = Math.max(1, Math.min(7, v.workingDaysPerWeek));
  const workingDaysPerMonth = workingDaysPerWeek * 4.33;

  const fuelCostPerKmBrl =
    v.consumptionKmPerUnit > 0 ? v.fuelPriceBrl / v.consumptionKmPerUnit : 0;

  const wearCostPerKmBrl =
    v.ownershipRegime === "rented"
      ? v.maintenancePerKmBrl + v.tiresPerKmBrl + v.depreciationPerKmBrl
      : v.maintenancePerKmBrl + v.tiresPerKmBrl + v.depreciationPerKmBrl;

  const variableCostPerKmBrl = fuelCostPerKmBrl + wearCostPerKmBrl;

  let dailyFixedCostBrl = v.monthlyFixedOverheadBrl / workingDaysPerMonth;
  if (v.ownershipRegime === "rented") {
    dailyFixedCostBrl += v.weeklyRentalBrl / workingDaysPerWeek;
  } else if (v.ownershipRegime === "financed") {
    dailyFixedCostBrl += v.monthlyFinancingBrl / workingDaysPerMonth;
  }

  const targetKm = Math.max(50, profile.dailyKmTarget);
  const estimatedFuelAtTargetKmBrl = variableCostPerKmBrl * targetKm;
  const estimatedTotalCostAtTargetKmBrl =
    dailyFixedCostBrl + estimatedFuelAtTargetKmBrl;

  const breakEvenGrossAtTargetKmBrl = estimatedTotalCostAtTargetKmBrl;
  const targetGrossAtTargetKm =
    estimatedTotalCostAtTargetKmBrl + profile.dailyNetProfitTargetBrl;
  const recommendedMinGrossPerKmBrl = targetGrossAtTargetKm / targetKm;

  return {
    dailyFixedCostBrl: round2(dailyFixedCostBrl),
    fuelCostPerKmBrl: round2(fuelCostPerKmBrl),
    wearCostPerKmBrl: round2(wearCostPerKmBrl),
    variableCostPerKmBrl: round2(variableCostPerKmBrl),
    estimatedFuelAtTargetKmBrl: round2(estimatedFuelAtTargetKmBrl),
    estimatedTotalCostAtTargetKmBrl: round2(estimatedTotalCostAtTargetKmBrl),
    breakEvenGrossAtTargetKmBrl: round2(breakEvenGrossAtTargetKmBrl),
    recommendedMinGrossPerKmBrl: round2(recommendedMinGrossPerKmBrl),
    marginalOnlyStrategy:
      v.ownershipRegime === "rented" && wearCostPerKmBrl === 0,
    fuelUnitLabel: FUEL_UNIT_LABELS[v.fuelType],
  };
}

export function evaluateRideContribution(
  profile: DriverProfile,
  fareBrl: number,
  pickupKm: number,
  tripKm: number,
  durationMinutes: number
): {
  totalKm: number;
  grossPerKmBrl: number;
  variableCostBrl: number;
  netContributionBrl: number;
  netPerKmBrl: number;
  netPerHourBrl: number;
} {
  const econ = calculateEconomics(profile);
  const totalKm = Math.max(0.1, pickupKm + tripKm);
  const safeMinutes = Math.max(1, durationMinutes);
  const variableCostBrl = totalKm * econ.variableCostPerKmBrl;
  const netContributionBrl = fareBrl - variableCostBrl;

  return {
    totalKm: round2(totalKm),
    grossPerKmBrl: round2(fareBrl / totalKm),
    variableCostBrl: round2(variableCostBrl),
    netContributionBrl: round2(netContributionBrl),
    netPerKmBrl: round2(netContributionBrl / totalKm),
    netPerHourBrl: round2((netContributionBrl / safeMinutes) * 60),
  };
}

export function computeShiftSummary(
  profile: DriverProfile,
  rides: RecordedRide[]
): ShiftSummary {
  const econ = calculateEconomics(profile);
  const ridesCount = rides.length;
  const totalKm = rides.reduce((acc, r) => acc + r.pickupKm + r.tripKm, 0);
  const totalMinutes = rides.reduce((acc, r) => acc + r.durationMinutes, 0);
  const grossRevenueBrl = rides.reduce((acc, r) => acc + r.fareBrl, 0);
  const variableCostBrl = rides.reduce((acc, r) => acc + r.variableCostBrl, 0);
  const netContributionBeforeFixedBrl = grossRevenueBrl - variableCostBrl;
  const trueNetProfitBrl = netContributionBeforeFixedBrl - econ.dailyFixedCostBrl;

  const breakEvenTotalBrl = econ.dailyFixedCostBrl + variableCostBrl;
  const breakEvenRemainingBrl = Math.max(
    0,
    econ.dailyFixedCostBrl - netContributionBeforeFixedBrl
  );
  const breakEvenProgressPct =
    econ.dailyFixedCostBrl > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (netContributionBeforeFixedBrl / econ.dailyFixedCostBrl) * 100
          )
        )
      : 100;

  const kmProgressPct = Math.min(
    100,
    (totalKm / Math.max(1, profile.dailyKmTarget)) * 100
  );
  const profitProgressPct = Math.min(
    100,
    Math.max(
      0,
      (trueNetProfitBrl / Math.max(1, profile.dailyNetProfitTargetBrl)) * 100
    )
  );

  const avgNetPerKmBrl =
    totalKm > 0 ? netContributionBeforeFixedBrl / totalKm : 0;
  const avgNetPerHourBrl =
    totalMinutes > 0 ? (netContributionBeforeFixedBrl / totalMinutes) * 60 : 0;

  return {
    ridesCount,
    totalKm: round2(totalKm),
    totalMinutes,
    grossRevenueBrl: round2(grossRevenueBrl),
    variableCostBrl: round2(variableCostBrl),
    dailyFixedCostBrl: econ.dailyFixedCostBrl,
    netContributionBeforeFixedBrl: round2(netContributionBeforeFixedBrl),
    trueNetProfitBrl: round2(trueNetProfitBrl),
    breakEvenTotalBrl: round2(breakEvenTotalBrl),
    breakEvenRemainingBrl: round2(breakEvenRemainingBrl),
    breakEvenProgressPct: round2(breakEvenProgressPct),
    kmProgressPct: round2(kmProgressPct),
    profitProgressPct: round2(profitProgressPct),
    avgNetPerKmBrl: round2(avgNetPerKmBrl),
    avgNetPerHourBrl: round2(avgNetPerHourBrl),
  };
}
