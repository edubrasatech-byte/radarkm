import { NextResponse } from "next/server";
import { computeShiftSummary } from "@/lib/economics";
import { scoreRideOffer } from "@/lib/ride-scorer";
import { readRadarState, writeRadarState } from "@/lib/store";
import type { RecordedRide, RideOfferInput } from "@/lib/types";
import { BASE_FLORIPA_WAVES } from "@/lib/waves-radar";

export async function POST(request: Request) {
  const offer = (await request.json()) as RideOfferInput;
  const current = await readRadarState();
  const waves = [...BASE_FLORIPA_WAVES, ...current.customWaves];
  const shift = computeShiftSummary(current.profile, current.rides);
  const evaluation = scoreRideOffer(current.profile, offer, waves, shift);

  const newRide: RecordedRide = {
    id: crypto.randomUUID(),
    platform: offer.platform,
    originZoneId: offer.originZoneId,
    destinationZoneId: offer.destinationZoneId,
    fareBrl: Number(offer.fareBrl),
    pickupKm: Number(offer.pickupKm),
    tripKm: Number(offer.tripKm),
    durationMinutes: Number(offer.durationMinutes),
    variableCostBrl: evaluation.variableCostBrl,
    netContributionBrl: evaluation.netContributionBrl,
    verdict: evaluation.verdict,
    score: evaluation.score,
    recordedAt: new Date().toISOString(),
  };

  const updated = await writeRadarState({
    ...current,
    rides: [newRide, ...current.rides],
    currentZoneId: offer.destinationZoneId,
  });

  return NextResponse.json({ state: updated, evaluation, ride: newRide });
}

export async function DELETE() {
  const current = await readRadarState();
  const updated = await writeRadarState({
    ...current,
    rides: [],
  });
  return NextResponse.json(updated);
}
