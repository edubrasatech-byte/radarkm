import { NextResponse } from "next/server";
import { computeShiftSummary } from "@/lib/economics";
import {
  findMicrozoneByCoords,
  matchMicrozoneByText,
} from "@/lib/floripa-zones";
import { scoreRideOffer } from "@/lib/ride-scorer";
import { readRadarState } from "@/lib/store";
import type { PlatformCategory } from "@/lib/types";
import { BASE_FLORIPA_WAVES } from "@/lib/waves-radar";

interface AndroidScoreRequest {
  platform?: PlatformCategory;
  originZoneId?: string;
  destinationZoneId?: string;
  originText?: string;
  destinationText?: string;
  lat?: number;
  lng?: number;
  fareBrl: number;
  pickupKm?: number;
  tripKm: number;
  durationMinutes: number;
  hourOfDay?: number;
}

export async function POST(request: Request) {
  const body = (await request.json()) as AndroidScoreRequest;
  const state = await readRadarState();
  const waves = [...BASE_FLORIPA_WAVES, ...state.customWaves];
  const shift = computeShiftSummary(state.profile, state.rides);

  let originZoneId = body.originZoneId ?? state.currentZoneId;
  if (typeof body.lat === "number" && typeof body.lng === "number") {
    originZoneId = findMicrozoneByCoords(body.lng, body.lat).zone.id;
  } else if (body.originText) {
    const matched = matchMicrozoneByText(body.originText);
    if (matched) originZoneId = matched.id;
  }

  let destinationZoneId = body.destinationZoneId ?? "centro-rita-maria";
  if (body.destinationText) {
    const matched = matchMicrozoneByText(body.destinationText);
    if (matched) destinationZoneId = matched.id;
  }

  const now = new Date();
  const hourOfDay =
    typeof body.hourOfDay === "number"
      ? body.hourOfDay
      : now.getHours() + now.getMinutes() / 60;

  const evaluation = scoreRideOffer(
    state.profile,
    {
      platform: body.platform ?? "uber_x",
      originZoneId,
      destinationZoneId,
      fareBrl: Number(body.fareBrl) || 0,
      pickupKm: Number(body.pickupKm) || 0,
      tripKm: Math.max(0.2, Number(body.tripKm) || 1),
      durationMinutes: Math.max(1, Number(body.durationMinutes) || 10),
      hourOfDay,
      weather: state.weather,
    },
    waves,
    shift
  );

  return NextResponse.json({
    evaluation,
    originZoneId,
    destinationZoneId,
    weather: state.weather,
    profileSnapshot: {
      vehicleLabel: state.profile.vehicle.label,
      ownershipRegime: state.profile.vehicle.ownershipRegime,
      dailyKmTarget: state.profile.dailyKmTarget,
    },
  });
}
