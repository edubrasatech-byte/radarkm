export type OwnershipRegime = "rented" | "owned" | "financed";

export type FuelType = "ethanol" | "gasoline" | "gnv" | "electric" | "hybrid";

export type PlatformCategory =
  | "uber_x"
  | "uber_comfort"
  | "uber_black"
  | "99_pop"
  | "99_plus";

export type WeatherCondition = "clear" | "light_rain" | "heavy_rain";

export type MacroRegion =
  | "Ilha Centro"
  | "Ilha Leste"
  | "Ilha Sul"
  | "Ilha Norte"
  | "Continente"
  | "São José"
  | "Palhoça"
  | "Biguaçu";

export type ZoneIdealMode = "short" | "long" | "balanced" | "avoid_peak";

export interface VehicleProfile {
  id: string;
  label: string;
  ownershipRegime: OwnershipRegime;
  fuelType: FuelType;
  consumptionKmPerUnit: number;
  fuelPriceBrl: number;
  weeklyRentalBrl: number;
  monthlyFinancingBrl: number;
  monthlyFixedOverheadBrl: number;
  workingDaysPerWeek: number;
  maintenancePerKmBrl: number;
  tiresPerKmBrl: number;
  depreciationPerKmBrl: number;
  enabledCategories: PlatformCategory[];
  hasLargeTrunk: boolean;
}

export interface DriverProfile {
  id: string;
  driverName: string;
  citySlug: string;
  dailyKmTarget: number;
  dailyNetProfitTargetBrl: number;
  minNetBrlPerKm: number;
  minNetBrlPerHour: number;
  homeZoneId: string;
  voiceAlertsEnabled: boolean;
  vehicle: VehicleProfile;
}

export interface EconomicsBreakdown {
  dailyFixedCostBrl: number;
  fuelCostPerKmBrl: number;
  wearCostPerKmBrl: number;
  variableCostPerKmBrl: number;
  estimatedFuelAtTargetKmBrl: number;
  estimatedTotalCostAtTargetKmBrl: number;
  breakEvenGrossAtTargetKmBrl: number;
  recommendedMinGrossPerKmBrl: number;
  marginalOnlyStrategy: boolean;
  fuelUnitLabel: string;
}

export interface Microzone {
  id: string;
  name: string;
  macroRegion: MacroRegion;
  center: [number, number]; // [lng, lat]
  polygon: [number, number][]; // [lng, lat][]
  returnIndex: number; // 0-100
  bridgePenaltyRisk: number; // 0-100
  idealMode: ZoneIdealMode;
  comfortAffinity: number; // 0-100
  peakTrafficHours: number[];
  shortRideHotHours: number[];
  longRideHotHours: number[];
  tacticalTip: string;
  cautionNote?: string;
}

export type WaveSourceType =
  | "airport_fln"
  | "bus_rita_maria"
  | "event"
  | "university"
  | "weather";

export interface DemandWave {
  id: string;
  sourceType: WaveSourceType;
  title: string;
  zoneId: string;
  zoneName: string;
  startHour: number; // e.g. 6.25 = 06:15
  peakExitHour: number;
  endHour: number;
  intensity: "medium" | "high" | "extreme";
  highwayDelayMinutes: number;
  recommendedMode: "short" | "long" | "comfort_priority";
  recommendedCategories: PlatformCategory[];
  crowdNote: string;
  sourceLabel: string;
  sourceUrl?: string;
  isCustom?: boolean;
}

export interface RideOfferInput {
  platform: PlatformCategory;
  originZoneId: string;
  destinationZoneId: string;
  fareBrl: number;
  pickupKm: number;
  tripKm: number;
  durationMinutes: number;
  surgeMultiplier?: number;
  hourOfDay: number;
  weather: WeatherCondition;
}

export type ScorerVerdict = "green" | "yellow" | "red";

export interface RideEvaluation {
  verdict: ScorerVerdict;
  score: number; // 0-100
  headline: string;
  reasons: string[];
  warningNote?: string;
  totalKm: number;
  grossPerKmBrl: number;
  variableCostBrl: number;
  netContributionBrl: number;
  netPerKmBrl: number;
  netPerHourBrl: number;
  estimatedAdjustedMinutes: number;
  opportunityAlert?: string;
}

export interface RecordedRide {
  id: string;
  platform: PlatformCategory;
  originZoneId: string;
  destinationZoneId: string;
  fareBrl: number;
  pickupKm: number;
  tripKm: number;
  durationMinutes: number;
  variableCostBrl: number;
  netContributionBrl: number;
  verdict: ScorerVerdict;
  score: number;
  recordedAt: string;
}

export interface ShiftSummary {
  ridesCount: number;
  totalKm: number;
  totalMinutes: number;
  grossRevenueBrl: number;
  variableCostBrl: number;
  dailyFixedCostBrl: number;
  netContributionBeforeFixedBrl: number;
  trueNetProfitBrl: number;
  breakEvenTotalBrl: number;
  breakEvenRemainingBrl: number;
  breakEvenProgressPct: number;
  kmProgressPct: number;
  profitProgressPct: number;
  avgNetPerKmBrl: number;
  avgNetPerHourBrl: number;
}

export interface HourlyDirective {
  hour: number;
  label: string;
  focusZoneId: string;
  focusZoneName: string;
  strategyMode: "TIRO CURTO" | "TIRO LONGO" | "COMFORT PRIORITÁRIO" | "REPOSICIONAR";
  headline: string;
  instruction: string;
  avoidNote: string;
  activeWaves: DemandWave[];
}
