import { NextResponse } from "next/server";
import { getMicrozoneById } from "@/lib/floripa-zones";
import { readRadarState, writeRadarState } from "@/lib/store";
import type { DemandWave, PlatformCategory } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    title: string;
    zoneId: string;
    startHour: number;
    peakExitHour: number;
    endHour: number;
    crowdNote?: string;
    sourceLabel?: string;
    sourceUrl?: string;
    recommendedMode?: DemandWave["recommendedMode"];
  };

  const current = await readRadarState();
  const zone = getMicrozoneById(body.zoneId);

  const newWave: DemandWave = {
    id: `custom-${crypto.randomUUID().slice(0, 8)}`,
    sourceType: "event",
    title: body.title.trim(),
    zoneId: zone.id,
    zoneName: zone.name,
    startHour: Number(body.startHour),
    peakExitHour: Number(body.peakExitHour),
    endHour: Number(body.endHour),
    intensity: "high",
    highwayDelayMinutes: 0,
    recommendedMode: body.recommendedMode ?? "comfort_priority",
    recommendedCategories: [
      "uber_comfort",
      "uber_x",
      "99_plus",
      "99_pop",
    ] as PlatformCategory[],
    crowdNote:
      body.crowdNote?.trim() ||
      "Evento cadastrado manualmente pelo motorista/curadoria local.",
    sourceLabel: body.sourceLabel?.trim() || "Radar Manual / Instagram",
    sourceUrl: body.sourceUrl?.trim() || undefined,
    isCustom: true,
  };

  const updated = await writeRadarState({
    ...current,
    customWaves: [newWave, ...current.customWaves],
  });

  return NextResponse.json({ state: updated, wave: newWave });
}
