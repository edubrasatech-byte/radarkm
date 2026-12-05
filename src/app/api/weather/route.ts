import { NextResponse } from "next/server";
import type { WeatherCondition } from "@/lib/types";

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    precipitation?: number;
    rain?: number;
    weather_code?: number;
  };
}

function mapWeatherCode(
  code: number | undefined,
  rainMm: number
): WeatherCondition {
  if (rainMm >= 3.5) return "heavy_rain";
  if (rainMm > 0.1) return "light_rain";
  if (code === undefined) return "clear";
  // WMO weather codes for moderate/heavy rain, thunderstorms
  if ([65, 67, 81, 82, 95, 96, 99].includes(code)) return "heavy_rain";
  // WMO codes for drizzle / light rain / showers
  if ([51, 53, 55, 56, 57, 61, 63, 66, 80].includes(code)) return "light_rain";
  return "clear";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat") ?? "-27.5954";
  const lng = searchParams.get("lng") ?? "-48.5480";

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      lat
    )}&longitude=${encodeURIComponent(
      lng
    )}&current=temperature_2m,precipitation,rain,weather_code&timezone=America%2FSao_Paulo`;

    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) {
      throw new Error("Open-Meteo unavailable");
    }

    const data = (await res.json()) as OpenMeteoResponse;
    const rainMm = data.current?.rain ?? data.current?.precipitation ?? 0;
    const condition = mapWeatherCode(data.current?.weather_code, rainMm);

    return NextResponse.json({
      condition,
      temperatureC: data.current?.temperature_2m ?? null,
      rainMm,
      source: "open-meteo-live",
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      condition: "clear" as WeatherCondition,
      temperatureC: null,
      rainMm: 0,
      source: "fallback",
      updatedAt: new Date().toISOString(),
    });
  }
}
