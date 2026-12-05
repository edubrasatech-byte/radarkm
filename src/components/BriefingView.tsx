"use client";

import { useMemo, useState } from "react";
import {
  Bus,
  CalendarPlus,
  Clock,
  MapPin,
  Plane,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { FloripaMap } from "./FloripaMap";
import { FLORIPA_MICROZONES, getMicrozoneById } from "@/lib/floripa-zones";
import { generateDailyTimeline, getCockpitGuidance } from "@/lib/strategy";
import type {
  DemandWave,
  DriverProfile,
  ShiftSummary,
  WeatherCondition,
} from "@/lib/types";
import { formatHourDecimal } from "@/lib/waves-radar";

interface BriefingViewProps {
  profile: DriverProfile;
  waves: DemandWave[];
  shiftSummary: ShiftSummary;
  currentHour: number;
  weather: WeatherCondition;
  currentZoneId: string;
  onChangeCurrentZone: (zoneId: string) => void;
  onAddWave: (payload: {
    title: string;
    zoneId: string;
    startHour: number;
    peakExitHour: number;
    endHour: number;
    crowdNote: string;
    sourceLabel: string;
    sourceUrl?: string;
  }) => Promise<void>;
}

export function BriefingView({
  profile,
  waves,
  shiftSummary,
  currentHour,
  weather,
  currentZoneId,
  onChangeCurrentZone,
  onAddWave,
}: BriefingViewProps) {
  const [selectedZoneId, setSelectedZoneId] = useState(currentZoneId);
  const [showEventForm, setShowEventForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [eventTitle, setEventTitle] = useState("");
  const [eventZoneId, setEventZoneId] = useState("jurere");
  const [eventStart, setEventStart] = useState(21);
  const [eventPeak, setEventPeak] = useState(23.5);
  const [eventEnd, setEventEnd] = useState(1.5);
  const [eventSource, setEventSource] = useState("@instagram / Sympla");
  const [eventUrl, setEventUrl] = useState("");
  const [eventNote, setEventNote] = useState("");

  const guidance = useMemo(
    () =>
      getCockpitGuidance(
        profile,
        waves,
        currentHour,
        weather,
        currentZoneId,
        shiftSummary
      ),
    [profile, waves, currentHour, weather, currentZoneId, shiftSummary]
  );

  const timeline = useMemo(
    () => generateDailyTimeline(profile, waves, weather),
    [profile, waves, weather]
  );

  const selectedZone = getMicrozoneById(selectedZoneId);
  const currentHourInt = Math.floor(((currentHour % 24) + 24) % 24);

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    setSubmitting(true);
    try {
      await onAddWave({
        title: eventTitle,
        zoneId: eventZoneId,
        startHour: eventStart,
        peakExitHour: eventPeak,
        endHour: eventEnd,
        crowdNote:
          eventNote || "Saída com alta demanda prevista; priorizar Comfort/dinâmica.",
        sourceLabel: eventSource,
        sourceUrl: eventUrl || undefined,
      });
      setEventTitle("");
      setEventNote("");
      setEventUrl("");
      setShowEventForm(false);
    } finally {
      setSubmitting(false);
    }
  }

  const sourceIcon = (t: DemandWave["sourceType"]) => {
    if (t === "bus_rita_maria") return <Bus className="w-4 h-4 text-amber-400" />;
    if (t === "airport_fln") return <Plane className="w-4 h-4 text-cyan-400" />;
    return <Sparkles className="w-4 h-4 text-purple-400" />;
  };

  return (
    <div className="space-y-5">
      {/* MAPA + INSPETOR DA MICROZONA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <FloripaMap
            selectedZoneId={selectedZoneId}
            currentZoneId={currentZoneId}
            focusZoneId={guidance.directive.focusZoneId}
            activeWaves={guidance.upcomingWaves}
            onSelectZone={setSelectedZoneId}
          />
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0B0F17] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                  {selectedZone.macroRegion}
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  {selectedZone.name}
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/10 text-white tabular-nums">
                Retorno {selectedZone.returnIndex}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-[#05070A] border border-white/10 p-2.5">
                <p className="text-[10px] text-slate-400">Modo Ideal</p>
                <p className="text-xs font-bold text-emerald-300 mt-0.5 uppercase">
                  {selectedZone.idealMode === "short"
                    ? "Tiro Curto"
                    : selectedZone.idealMode === "long"
                    ? "Tiro Longo"
                    : selectedZone.idealMode === "avoid_peak"
                    ? "Cautela"
                    : "Equilibrado"}
                </p>
              </div>
              <div className="rounded-xl bg-[#05070A] border border-white/10 p-2.5">
                <p className="text-[10px] text-slate-400">Comfort</p>
                <p className="text-xs font-bold text-cyan-300 mt-0.5 tabular-nums">
                  {selectedZone.comfortAffinity}/100
                </p>
              </div>
              <div className="rounded-xl bg-[#05070A] border border-white/10 p-2.5">
                <p className="text-[10px] text-slate-400">Risco Ponte</p>
                <p className="text-xs font-bold text-amber-300 mt-0.5 tabular-nums">
                  {selectedZone.bridgePenaltyRisk}%
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedZone.tacticalTip}
            </p>
            {selectedZone.cautionNote && (
              <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl p-2.5">
                ⚠ {selectedZone.cautionNote}
              </p>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onChangeCurrentZone(selectedZone.id)}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                currentZoneId === selectedZone.id
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-white text-slate-950 hover:bg-slate-200"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              {currentZoneId === selectedZone.id
                ? "Esta é sua posição atual"
                : "Definir como minha posição atual"}
            </button>

            <div className="pt-1">
              <p className="text-[11px] text-slate-400 mb-1.5 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                Top 3 Zonas Quentes Agora:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {guidance.hotZonesNow.slice(0, 3).map((hz) => (
                  <button
                    key={hz.id}
                    type="button"
                    onClick={() => setSelectedZoneId(hz.id)}
                    className="px-2 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
                  >
                    {hz.name.split("/")[0].trim()} ({hz.score})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AGENDA VIVA: RITA MARIA + FLN + EVENTOS / FESTAS */}
      <section className="rounded-3xl border border-white/10 bg-[#0B0F17] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              Radar de Ondas da Grande Floripa (Rita Maria • FLN • Festas)
            </h3>
            <p className="text-xs text-slate-400">
              Chegadas de ônibus com ponderação de atraso nas BRs, pousos do aeroporto e eventos locais.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowEventForm((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 text-xs font-bold hover:bg-cyan-500/25 transition cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            {showEventForm ? "Fechar Cadastro" : "+ Cadastrar Festa / Evento"}
          </button>
        </div>

        {showEventForm && (
          <form
            onSubmit={handleCreateEvent}
            className="rounded-2xl border border-cyan-500/30 bg-[#05070A] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">
                Nome da Festa / Show / Evento
              </label>
              <input
                required
                placeholder="Ex.: Sunset P12 / Show na Arena Opus / Congresso CentroSul"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                className="w-full rounded-xl bg-[#0B0F17] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Microzona
              </label>
              <select
                value={eventZoneId}
                onChange={(e) => setEventZoneId(e.target.value)}
                className="w-full rounded-xl bg-[#0B0F17] border border-white/15 px-3 py-2 text-sm text-white"
              >
                {FLORIPA_MICROZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Fonte / Instagram / Link
              </label>
              <input
                placeholder="@perfil ou Sympla/Blueticket"
                value={eventSource}
                onChange={(e) => setEventSource(e.target.value)}
                className="w-full rounded-xl bg-[#0B0F17] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Início (h)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="23.5"
                value={eventStart}
                onChange={(e) => setEventStart(Number(e.target.value))}
                className="w-full rounded-xl bg-[#0B0F17] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Pico de Saída (h)
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                max="23.75"
                value={eventPeak}
                onChange={(e) => setEventPeak(Number(e.target.value))}
                className="w-full rounded-xl bg-[#0B0F17] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Fim (h)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="23.5"
                value={eventEnd}
                onChange={(e) => setEventEnd(Number(e.target.value))}
                className="w-full rounded-xl bg-[#0B0F17] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2 px-4 rounded-xl bg-cyan-400 text-slate-950 font-bold text-sm hover:bg-cyan-300 transition cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Salvando..." : "Salvar no Radar"}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {waves.map((w) => (
            <div
              key={w.id}
              onClick={() => setSelectedZoneId(w.zoneId)}
              className="rounded-2xl border border-white/10 bg-[#05070A] p-4 hover:border-white/25 transition cursor-pointer space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {sourceIcon(w.sourceType)}
                  <h4 className="text-xs font-bold text-white truncate">
                    {w.title}
                  </h4>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    w.intensity === "extreme"
                      ? "bg-rose-500/20 text-rose-300"
                      : w.intensity === "high"
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-slate-700/60 text-slate-300"
                  }`}
                >
                  {w.intensity === "extreme"
                    ? "Extrema"
                    : w.intensity === "high"
                    ? "Forte"
                    : "Média"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-cyan-300 tabular-nums">
                <span>
                  {formatHourDecimal(w.startHour)} – {formatHourDecimal(w.endHour)}
                </span>
                <span className="text-slate-500">•</span>
                <span>Pico {formatHourDecimal(w.peakExitHour)}</span>
                {w.highwayDelayMinutes > 0 && (
                  <span className="text-amber-300">
                    (+{w.highwayDelayMinutes}m rodovia)
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {w.crowdNote}
              </p>
              <p className="text-[10px] text-slate-500">Fonte: {w.sourceLabel}</p>
            </div>
          ))}
        </div>
      </section>

      {/* LINHA DO TEMPO HORA A HORA — PEGANDO PELA MÃO */}
      <section className="rounded-3xl border border-white/10 bg-[#0B0F17] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              Plano Tático do Dia — Hora a Hora
            </h3>
            <p className="text-xs text-slate-400">
              Adaptado ao seu perfil ({profile.vehicle.label}) e ao clima atual.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {timeline.map((slot) => {
            const isNow = slot.hour === currentHourInt;
            return (
              <div
                key={slot.hour}
                className={`rounded-2xl border p-3.5 transition ${
                  isNow
                    ? "border-cyan-400 bg-cyan-500/10"
                    : "border-white/10 bg-[#05070A]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold tabular-nums ${
                        isNow
                          ? "bg-cyan-400 text-slate-950"
                          : "bg-white/10 text-slate-200"
                      }`}
                    >
                      {slot.label}
                    </span>
                    <span className="text-xs font-bold text-emerald-300">
                      {slot.strategyMode}
                    </span>
                    <span className="text-xs text-slate-400">
                      → {slot.focusZoneName}
                    </span>
                  </div>
                  {isNow && (
                    <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
                      ● Agora
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-white">
                  {slot.headline}
                </p>
                <p className="mt-1 text-xs text-slate-300">{slot.instruction}</p>
                <p className="mt-1 text-[11px] text-rose-300/80">
                  Evitar: {slot.avoidNote}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
