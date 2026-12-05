import { promises as fs } from "node:fs";
import path from "node:path";
import { DEFAULT_DRIVER_PROFILE } from "./economics";
import type {
  DemandWave,
  DriverProfile,
  RecordedRide,
  WeatherCondition,
} from "./types";

export interface PersistedRadarState {
  profile: DriverProfile;
  rides: RecordedRide[];
  customWaves: DemandWave[];
  weather: WeatherCondition;
  currentZoneId: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "radarkm-state.json");

export function getInitialState(): PersistedRadarState {
  return {
    profile: DEFAULT_DRIVER_PROFILE,
    rides: [],
    customWaves: [],
    weather: "clear",
    currentZoneId: DEFAULT_DRIVER_PROFILE.homeZoneId,
  };
}

export async function readRadarState(): Promise<PersistedRadarState> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<PersistedRadarState>;
    const initial = getInitialState();
    return {
      profile: parsed.profile ?? initial.profile,
      rides: Array.isArray(parsed.rides) ? parsed.rides : [],
      customWaves: Array.isArray(parsed.customWaves) ? parsed.customWaves : [],
      weather: parsed.weather ?? "clear",
      currentZoneId: parsed.currentZoneId ?? initial.currentZoneId,
    };
  } catch {
    return getInitialState();
  }
}

export async function writeRadarState(
  next: PersistedRadarState
): Promise<PersistedRadarState> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(next, null, 2), "utf-8");
  return next;
}
