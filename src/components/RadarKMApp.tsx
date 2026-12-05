"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CloudRain,
  Compass,
  Gauge,
  Radio,
  Settings2,
  Sun,
} from "lucide-react";
import { BriefingView } from "./BriefingView";
import { CockpitView } from "./CockpitView";
import { ProfileSettingsView } from "./ProfileSettingsView";
import { computeShiftSummary } from "@/lib/economics";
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

  useEffect(() => {
    let active = true;
    fetch("/api/state")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PersistedRadarState | null) => {
        if (!active) return;
        setRealHour(getLocalDecimalHour());
        if (data) setState(data);
      })
      .catch(() => {});

    const id = setInterval(() => {
      setRealHour(getLocalDecimalHour());
    }, 30000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const currentHour = simulatedHour ?? realHour;
  const allWaves = useMemo(
    () => [...BASE_FLORIPA_WAVES, ...state.customWaves],
    [state.customWaves]
  );

  const shiftSummary = useMemo(
    () => computeShiftSummary(state.profile, state.rides),
    [state.profile, state.rides]
  );

  async function patchState(patch: {
    profile?: DriverProfile;
    weather?: WeatherCondition;
    currentZoneId?: string;
  }) {
    setState((prev) => ({
      ...prev,
      profile: patch.profile ?? prev.profile,
      weather: patch.weather ?? prev.weather,
      currentZoneId: patch.currentZoneId ?? prev.currentZoneId,
    }));

    const res = await fetch("/api/state", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const updated = (await res.json()) as PersistedRadarState;
      setState(updated);
    }
  }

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
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  Grande Floripa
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

        {/* BARRA DE CONTEXTO AO VIVO (HORA & CLIMA) */}
        <div className="border-t border-white/5 bg-[#080B12]">
          <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 mr-1">
                Horário tático:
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
                Agora ({formatHourDecimal(realHour)})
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
              {(
                [
                  { id: "clear", label: "Tempo Bom", icon: Sun },
                  { id: "light_rain", label: "Chuva Leve", icon: CloudRain },
                  { id: "heavy_rain", label: "Chuva Forte", icon: CloudRain },
                ] as const
              ).map((w) => {
                const Icon = w.icon;
                const active = state.weather === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => patchState({ weather: w.id })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border flex items-center gap-1 cursor-pointer ${
                      active
                        ? w.id === "heavy_rain"
                          ? "bg-rose-500/20 border-rose-400 text-rose-200"
                          : w.id === "light_rain"
                          ? "bg-amber-500/20 border-amber-400 text-amber-200"
                          : "bg-white/15 border-white/40 text-white"
                        : "border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>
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
            onChangeCurrentZone={(zoneId) =>
              patchState({ currentZoneId: zoneId })
            }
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
            onChangeCurrentZone={(zoneId) =>
              patchState({ currentZoneId: zoneId })
            }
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
