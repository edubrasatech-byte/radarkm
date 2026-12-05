"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CloudRain,
  Compass,
  Gauge,
  LocateFixed,
  Radio,
  Settings2,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import { BriefingView } from "./BriefingView";
import { CockpitView } from "./CockpitView";
import { ProfileSettingsView } from "./ProfileSettingsView";
import { computeShiftSummary } from "@/lib/economics";
import {
  findMicrozoneByCoords,
  getMicrozoneById,
} from "@/lib/floripa-zones";
import type { PersistedRadarState } from "@/lib/store";
import type {
  DriverProfile,
  RideOfferInput,
  WeatherCondition,
} from "@/lib/types";
import { BASE_FLORIPA_WAVES, formatHourDecimal } from "@/lib/waves-radar";

type ActiveTab = "cockpit" | "briefing" | "profile";

interface RadarKMAppProps {
  initialState: PersistedRadarState;
}

function getLocalDecimalHour(): number {
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60;
}

export function RadarKMApp({ initialState }: RadarKMAppProps) {
  const [state, setState] = useState<PersistedRadarState>(initialState);
  const [tab, setTab] = useState<ActiveTab>("cockpit");
  const [simulatedHour, setSimulatedHour] = useState<number | null>(null);
  const [realHour, setRealHour] = useState<number>(9);
  const [showScenarioBar, setShowScenarioBar] = useState(false);

  const [gpsEnabled, setGpsEnabled] = useState(true);
  const [gpsStatus, setGpsStatus] = useState<
    "detecting" | "active" | "denied" | "paused"
  >("detecting");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [liveTempC, setLiveTempC] = useState<number | null>(null);
  const [weatherManualOverride, setWeatherManualOverride] = useState(false);
  const lastZoneSentRef = useRef<string>(initialState.currentZoneId);

  const currentHour = simulatedHour ?? realHour;
  const allWaves = useMemo(
    () => [...BASE_FLORIPA_WAVES, ...state.customWaves],
    [state.customWaves]
  );

  const shiftSummary = useMemo(
    () => computeShiftSummary(state.profile, state.rides),
    [state.profile, state.rides]
  );

  const patchState = useCallback(
    async (patch: {
      profile?: DriverProfile;
      weather?: WeatherCondition;
      currentZoneId?: string;
    }) => {
      setState((prev) => ({
        ...prev,
        profile: patch.profile ?? prev.profile,
        weather: patch.weather ?? prev.weather,
        currentZoneId: patch.currentZoneId ?? prev.currentZoneId,
      }));

      try {
        const res = await fetch("/api/state", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (res.ok) {
          const updated = (await res.json()) as PersistedRadarState;
          setState(updated);
        }
      } catch {
        // Keep optimistic UI state on transient offline network
      }
    },
    []
  );

  // Hidrata estado inicial + hora local + clima automático de Florianópolis
  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const res = await fetch("/api/state");
        if (active && res.ok) {
          const data = (await res.json()) as PersistedRadarState;
          setRealHour(getLocalDecimalHour());
          lastZoneSentRef.current = data.currentZoneId;
          setState(data);
        } else if (active) {
          setRealHour(getLocalDecimalHour());
        }
      } catch {
        if (active) setRealHour(getLocalDecimalHour());
      }
    }

    loadInitial();

    const clockId = setInterval(() => {
      setRealHour(getLocalDecimalHour());
    }, 30000);

    return () => {
      active = false;
      clearInterval(clockId);
    };
  }, []);

  // Clima automático em tempo real (Open-Meteo Floripa) a cada 10 min
  useEffect(() => {
    if (weatherManualOverride) return;
    let active = true;

    async function syncWeather() {
      const lat = coords?.lat ?? -27.5954;
      const lng = coords?.lng ?? -48.548;
      try {
        const res = await fetch(`/api/weather?lat=${lat}&lng=${lng}`);
        if (!active || !res.ok) return;
        const data = (await res.json()) as {
          condition: WeatherCondition;
          temperatureC: number | null;
        };
        setLiveTempC(data.temperatureC);
        patchState({ weather: data.condition });
      } catch {
        // Ignore transient weather fetch errors
      }
    }

    syncWeather();
    const weatherId = setInterval(syncWeather, 600000);
    return () => {
      active = false;
      clearInterval(weatherId);
    };
  }, [coords?.lat, coords?.lng, weatherManualOverride, patchState]);

  // GPS Contínuo Automático (watchPosition -> Point-in-Polygon)
  useEffect(() => {
    if (!gpsEnabled) {
      return;
    }
    if (
      typeof navigator === "undefined" ||
      !("geolocation" in navigator)
    ) {
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setGpsStatus("active");

        const detected = findMicrozoneByCoords(longitude, latitude);
        if (detected.zone.id !== lastZoneSentRef.current) {
          lastZoneSentRef.current = detected.zone.id;
          patchState({ currentZoneId: detected.zone.id });
        }
      },
      () => {
        setGpsStatus("denied");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 15000,
        timeout: 12000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [gpsEnabled, patchState]);

  async function handleRecordRide(offer: RideOfferInput) {
    const res = await fetch("/api/rides", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(offer),
    });
    if (res.ok) {
      const data = (await res.json()) as { state: PersistedRadarState };
      setState(data.state);
    }
  }

  async function handleResetShift() {
    const res = await fetch("/api/rides", { method: "DELETE" });
    if (res.ok) {
      const updated = (await res.json()) as PersistedRadarState;
      setState(updated);
    }
  }

  async function handleAddWave(payload: {
    title: string;
    zoneId: string;
    startHour: number;
    peakExitHour: number;
    endHour: number;
    crowdNote: string;
    sourceLabel: string;
    sourceUrl?: string;
  }) {
    const res = await fetch("/api/waves", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { state: PersistedRadarState };
      setState(data.state);
    }
  }

  const currentZone = getMicrozoneById(state.currentZoneId);
  const weatherLabel =
    state.weather === "heavy_rain"
      ? "Chuva Forte"
      : state.weather === "light_rain"
      ? "Chuva Leve"
      : "Tempo Bom";

  return (
    <div className="min-h-screen bg-[#05070A] text-[#f3f6fb] pb-16">
      {/* TOP BAR */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#05070A]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-white">
                  RadarKM
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  Zero-Toque
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {state.profile.vehicle.label} •{" "}
                {state.profile.dailyKmTarget} km/dia
              </p>
            </div>
          </div>

          {/* NAVEGAÇÃO PRINCIPAL */}
          <nav className="flex items-center gap-1 rounded-2xl bg-[#0B0F17] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setTab("cockpit")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                tab === "cockpit"
                  ? "bg-white text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              Cockpit
            </button>
            <button
              type="button"
              onClick={() => setTab("briefing")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                tab === "briefing"
                  ? "bg-white text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Mapa & Plano
            </button>
            <button
              type="button"
              onClick={() => setTab("profile")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                tab === "profile"
                  ? "bg-white text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              Meu Carro
            </button>
          </nav>
        </div>

        {/* TELEMETRIA AUTOMÁTICA (GPS + CLIMA + HORA REAL) */}
        <div className="border-t border-white/5 bg-[#080B12]">
          <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !gpsEnabled;
                  setGpsEnabled(next);
                  setGpsStatus(next ? "detecting" : "paused");
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer ${
                  gpsEnabled && gpsStatus === "active"
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : gpsEnabled && gpsStatus === "detecting"
                    ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                    : "bg-white/5 border-white/15 text-slate-300"
                }`}
              >
                <LocateFixed className="w-3 h-3" />
                {gpsEnabled && gpsStatus === "active"
                  ? `GPS Automático: ${currentZone.name.split("/")[0].trim()}`
                  : gpsEnabled && gpsStatus === "detecting"
                  ? "GPS Detectando zona..."
                  : gpsStatus === "denied"
                  ? `GPS bloqueado (Manual: ${currentZone.name.split("/")[0].trim()})`
                  : `GPS Pausado (${currentZone.name.split("/")[0].trim()})`}
              </button>

              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/5 border border-white/10 text-slate-200 flex items-center gap-1.5">
                {state.weather === "clear" ? (
                  <Sun className="w-3 h-3 text-amber-300" />
                ) : (
                  <CloudRain className="w-3 h-3 text-cyan-300" />
                )}
                {weatherLabel}
                {liveTempC !== null && !weatherManualOverride
                  ? ` • ${Math.round(liveTempC)}°C`
                  : ""}
                <span className="text-[10px] text-slate-400">
                  {weatherManualOverride ? "(Simulado)" : "(Ao Vivo)"}
                </span>
              </span>

              <span className="text-[11px] text-slate-400 tabular-nums">
                {formatHourDecimal(currentHour)}
                {simulatedHour !== null ? " (Simulado)" : ""}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowScenarioBar((v) => !v)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3" />
              {showScenarioBar ? "Ocultar Simulação" : "Simular Cenário"}
            </button>
          </div>

          {showScenarioBar && (
            <div className="max-w-7xl mx-auto px-4 py-2.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400 mr-1">
                  Testar horário:
                </span>
                <button
                  type="button"
                  onClick={() => setSimulatedHour(null)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    simulatedHour === null
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                      : "border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  Hora Real ({formatHourDecimal(realHour)})
                </button>
                {[
                  { label: "06:15 Rita Maria", h: 6.25 },
                  { label: "08:15 FLN", h: 8.25 },
                  { label: "18:15 Rush Ponte", h: 18.25 },
                  { label: "22:30 FLN/Eventos", h: 22.5 },
                ].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setSimulatedHour(s.h)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      simulatedHour === s.h
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                        : "border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setWeatherManualOverride(false)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    !weatherManualOverride
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                      : "border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  Clima Auto
                </button>
                {(
                  [
                    { id: "clear", label: "Bom" },
                    { id: "light_rain", label: "Chuva Leve" },
                    { id: "heavy_rain", label: "Chuva Forte" },
                  ] as const
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setWeatherManualOverride(true);
                      patchState({ weather: w.id });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      weatherManualOverride && state.weather === w.id
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                        : "border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-7xl mx-auto px-4 pt-5">
        {tab === "cockpit" && (
          <CockpitView
            profile={state.profile}
            waves={allWaves}
            rides={state.rides}
            shiftSummary={shiftSummary}
            currentHour={currentHour}
            weather={state.weather}
            currentZoneId={state.currentZoneId}
            gpsActive={gpsEnabled && gpsStatus === "active"}
            onChangeCurrentZone={(zoneId) => {
              lastZoneSentRef.current = zoneId;
              patchState({ currentZoneId: zoneId });
            }}
            onRecordRide={handleRecordRide}
            onResetShift={handleResetShift}
            onOpenBriefing={() => setTab("briefing")}
          />
        )}

        {tab === "briefing" && (
          <BriefingView
            profile={state.profile}
            waves={allWaves}
            shiftSummary={shiftSummary}
            currentHour={currentHour}
            weather={state.weather}
            currentZoneId={state.currentZoneId}
            onChangeCurrentZone={(zoneId) => {
              lastZoneSentRef.current = zoneId;
              patchState({ currentZoneId: zoneId });
            }}
            onAddWave={handleAddWave}
          />
        )}

        {tab === "profile" && (
          <ProfileSettingsView
            profile={state.profile}
            onSaveProfile={(next) => patchState({ profile: next })}
          />
        )}
      </main>
    </div>
  );
}
