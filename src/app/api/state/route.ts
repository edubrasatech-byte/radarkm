import { NextResponse } from "next/server";
import { readRadarState, writeRadarState } from "@/lib/store";
import type { DriverProfile, WeatherCondition } from "@/lib/types";

export async function GET() {
  const state = await readRadarState();
  return NextResponse.json(state);
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as {
    profile?: DriverProfile;
    weather?: WeatherCondition;
    currentZoneId?: string;
  };
  const current = await readRadarState();
  const updated = await writeRadarState({
    ...current,
    profile: body.profile ?? current.profile,
    weather: body.weather ?? current.weather,
    currentZoneId: body.currentZoneId ?? current.currentZoneId,
  });
  return NextResponse.json(updated);
}
