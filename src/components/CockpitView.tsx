"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Flame,
  Fuel,
  Gauge,
  LocateFixed,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  TrendingUp,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  calculateEconomics,
  PLATFORM_LABELS,
} from "@/lib/economics";
import { FLORIPA_MICROZONES, getMicrozoneById } from "@/lib/floripa-zones";
import { scoreRideOffer } from "@/lib/ride-scorer";
import { getCockpitGuidance } from "@/lib/strategy";
import type {
  DemandWave,
  DriverProfile,
  PlatformCategory,
  RecordedRide,
  RideOfferInput,
  ShiftSummary,
  WeatherCondition,
} from "@/lib/types";
import { formatHourDecimal } from "@/lib/waves-radar";

interface CockpitViewProps {
  profile: DriverProfile;
  waves: DemandWave[];
  rides: RecordedRide[];
  shiftSummary: ShiftSummary;
  currentHour: number;
  weather: WeatherCondition;
  currentZoneId: string;
  gpsActive: boolean;
  onChangeCurrentZone: (zoneId: string) => void;
  onRecordRide: (offer: RideOfferInput) => Promise<void>;
  onResetShift: () => Promise<void>;
  onOpenBriefing: () => void;
}

const RIDE_PRESETS: Array<{
  label: string;
  offer: Omit<RideOfferInput, "hourOfDay" | "weather">;
}> = [
  {
    label: "FLN → Jurerê (Comfort R$ 98)",
    offer: {
      platform: "uber_comfort",
      originZoneId: "aeroporto-fln",
      destinationZoneId: "jurere",
      fareBrl: 98,
      pickupKm: 1.2,
      tripKm: 34,
      durationMinutes: 42,
    },
  },
  {
    label: "Trindade → Beira-Mar (UberX curto R$ 15)",
    offer: {
      platform: "uber_x",
      originZoneId: "trindade-ufsc",
      destinationZoneId: "beira-mar-norte",
      fareBrl: 15.5,
      pickupKm: 0.7,
      tripKm: 4.1,
      durationMinutes: 11,
    },
  },
  {
    label: "Centro → Pântano do Sul (99Pop R$ 42)",
    offer: {
      platform: "99_pop",
      originZoneId: "centro-rita-maria",
      destinationZoneId: "sul-ilha-extremo",
      fareBrl: 42,
      pickupKm: 1.5,
      tripKm: 28,
      durationMinutes: 44,
    },
  },
  {
    label: "Rita Maria → Kobrasol (Comfort R$ 27)",
    offer: {
      platform: "uber_comfort",
      originZoneId: "centro-rita-maria",
      destinationZoneId: "kobrasol-campinas",
      fareBrl: 27,
      pickupKm: 0.9,
      tripKm: 8.2,
      durationMinutes: 16,
    },
  },
];

export function CockpitView({
  profile,
  waves,
  rides,
  shiftSummary,
  currentHour,
  weather,
  currentZoneId,
  gpsActive,
  onChangeCurrentZone,
  onRecordRide,
  onResetShift,
  onOpenBriefing,
}: CockpitViewProps) {
  const econ = useMemo(() => calculateEconomics(profile), [profile]);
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

  const [showSimulator, setShowSimulator] = useState(false);
  const [offer, setOffer] = useState<Omit<RideOfferInput, "hourOfDay" | "weather">>({
    platform: profile.vehicle.enabledCategories[0] ?? "uber_comfort",
    originZoneId: currentZoneId,
    destinationZoneId: "beira-mar-norte",
    fareBrl: 29.5,
    pickupKm: 1.1,
    tripKm: 9.4,
    durationMinutes: 18,
  });
  const [saving, setSaving] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const liveOffer: RideOfferInput = useMemo(
    () => ({
      ...offer,
      hourOfDay: currentHour,
      weather,
    }),
    [offer, currentHour, weather]
  );

  const evaluation = useMemo(
    () => scoreRideOffer(profile, liveOffer, waves, shiftSummary),
    [profile, liveOffer, waves, shiftSummary]
  );

  function speakDirective() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(guidance.voiceScript);
    utter.lang = "pt-BR";
    utter.rate = 1.06;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  }

  async function handleAcceptAndLog() {
    setSaving(true);
    try {
      await onRecordRide(liveOffer);
    } finally {
      setSaving(false);
    }
  }

  const currentZone = getMicrozoneById(currentZoneId);

  const modeBadgeStyles: Record<typeof guidance.directive.strategyMode, string> = {
    "TIRO CURTO":
      "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
    "TIRO LONGO":
      "bg-amber-500/15 text-amber-300 border-amber-500/40",
    "COMFORT PRIORITÁRIO":
      "bg-cyan-500/15 text-cyan-300 border-cyan-500/40",
    REPOSICIONAR:
      "bg-purple-500/15 text-purple-300 border-purple-500/40",
  };

  const verdictColor =
    evaluation.verdict === "green"
      ? "border-emerald-500/60 bg-emerald-500/10"
      : evaluation.verdict === "yellow"
      ? "border-amber-500/60 bg-amber-500/10"
      : "border-rose-500/60 bg-rose-500/10";

  const verdictBadge =
    evaluation.verdict === "green"
      ? "bg-emerald-500 text-slate-950"
      : evaluation.verdict === "yellow"
      ? "bg-amber-400 text-slate-950"
      : "bg-rose-500 text-white";

  return (
    <div className="space-y-4">
      {/* 1. HERO DIRECTIVE BANNER — ZERO TOQUE */}
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#0D1420] via-[#090D16] to-[#05070A] p-5 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider border ${
                modeBadgeStyles[guidance.directive.strategyMode]
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              {guidance.directive.strategyMode}
            </span>
            <span className="text-xs text-slate-400">
              Alvo: <strong className="text-slate-100">{guidance.directive.focusZoneName}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={speakDirective}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              speaking
                ? "border-cyan-400 bg-cyan-500/20 text-cyan-200 animate-pulse"
                : "border-white/15 bg-white/5 text-slate-100 hover:bg-white/10"
            }`}
          >
            <Volume2 className="w-4 h-4 text-cyan-400" />
            {speaking ? "Falando no áudio..." : "Ouvir Copiloto"}
          </button>
        </div>

        <h2 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-white">
          {guidance.directive.headline}
        </h2>
        <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
          {guidance.directive.instruction}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs">
          <span className="text-rose-300/90 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            {guidance.directive.avoidNote}
          </span>
          <button
            type="button"
            onClick={onOpenBriefing}
            className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            Mapa & Plano Completo →
          </button>
        </div>
      </section>

      {/* 2. TELEMETRIA AO VIVO: BREAK-EVEN + META 300 KM + GPS & ONDAS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#0B0F17] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                {econ.marginalOnlyStrategy
                  ? "Ponto de Virada (Aluguel + Etanol)"
                  : "Break-Even do Turno (Custo Fixo + Variável)"}
              </p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span
                  className={`text-3xl font-extrabold tabular-nums ${
                    shiftSummary.trueNetProfitBrl >= 0
                      ? "text-emerald-400"
                      : "text-amber-300"
                  }`}
                >
                  {shiftSummary.trueNetProfitBrl >= 0 ? "+" : ""}
                  R$ {shiftSummary.trueNetProfitBrl.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400">
                  {shiftSummary.trueNetProfitBrl >= 0
                    ? "Lucro líquido livre no bolso"
                    : `Falta R$ ${shiftSummary.breakEvenRemainingBrl.toFixed(2)} p/ quitar fixo`}
                </span>
              </div>
            </div>

            {rides.length > 0 && (
              <button
                type="button"
                onClick={onResetShift}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white border border-white/10 hover:bg-white/5 cursor-pointer"
                title="Zerar turno para novo dia"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Novo Turno
              </button>
            )}
          </div>

          {/* Barra Break-Even */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400 tabular-nums">
              <span>
                Fixo do dia: <strong className="text-slate-200">R$ {econ.dailyFixedCostBrl.toFixed(2)}</strong>
              </span>
              <span>
                Bruto: <strong className="text-slate-200">R$ {shiftSummary.grossRevenueBrl.toFixed(2)}</strong> • Var.:{" "}
                <strong className="text-slate-200">R$ {shiftSummary.variableCostBrl.toFixed(2)}</strong>
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-white/5 overflow-hidden border border-white/10">
              <div
                className={`h-full transition-all duration-500 ${
                  shiftSummary.breakEvenProgressPct >= 100
                    ? "bg-gradient-to-r from-emerald-500 to-cyan-400"
                    : "bg-gradient-to-r from-amber-500 to-emerald-400"
                }`}
                style={{ width: `${shiftSummary.breakEvenProgressPct}%` }}
              />
            </div>
          </div>

          {/* Barra 300 KM */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs text-slate-400 tabular-nums">
              <span className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                Rodagem do Turno:{" "}
                <strong className="text-white">
                  {shiftSummary.totalKm.toFixed(1)} / {profile.dailyKmTarget} km
                </strong>
              </span>
              <span>{shiftSummary.kmProgressPct.toFixed(0)}% da meta</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/5 overflow-hidden border border-white/10">
              <div
                className="h-full bg-cyan-400 transition-all duration-500"
                style={{ width: `${shiftSummary.kmProgressPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3">
              <p className="text-[11px] text-slate-400">R$/km Líquido</p>
              <p className="text-lg font-bold text-white tabular-nums mt-0.5">
                R$ {shiftSummary.avgNetPerKmBrl.toFixed(2)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3">
              <p className="text-[11px] text-slate-400">R$/hora Líquido</p>
              <p className="text-lg font-bold text-white tabular-nums mt-0.5">
                R$ {shiftSummary.avgNetPerHourBrl.toFixed(0)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3">
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Fuel className="w-3 h-3 text-amber-400" /> Custo/km
              </p>
              <p className="text-lg font-bold text-emerald-300 tabular-nums mt-0.5">
                R$ {econ.variableCostPerKmBrl.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* RADAR AUTOMÁTICO: POSIÇÃO GPS + ONDAS + TOP 3 ZONAS QUENTES */}
        <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#0B0F17] p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                <LocateFixed
                  className={`w-3.5 h-3.5 ${
                    gpsActive ? "text-emerald-400" : "text-amber-400"
                  }`}
                />
                {gpsActive ? "Zona Detectada por GPS" : "Zona Atual (Fallback)"}
              </p>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-200 tabular-nums">
                Retorno {currentZone.returnIndex}%
              </span>
            </div>

            {gpsActive ? (
              <div className="mt-2 rounded-2xl bg-[#05070A] border border-emerald-500/30 px-3.5 py-2.5">
                <p className="text-sm font-bold text-white">{currentZone.name}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {currentZone.tacticalTip}
                </p>
              </div>
            ) : (
              <div className="mt-2 space-y-1.5">
                <select
                  value={currentZoneId}
                  onChange={(e) => {
                    onChangeCurrentZone(e.target.value);
                    setOffer((prev) => ({
                      ...prev,
                      originZoneId: e.target.value,
                    }));
                  }}
                  className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm font-medium text-white focus:outline-none focus:border-cyan-400"
                >
                  {FLORIPA_MICROZONES.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} ({z.macroRegion})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-slate-400">{currentZone.tacticalTip}</p>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-white/10">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Ondas Vivas (FLN • Rita Maria • Eventos)
            </p>
            {guidance.upcomingWaves.length === 0 ? (
              <div className="space-y-1.5">
                <p className="text-[11px] text-slate-400 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  Melhores áreas neste horário:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {guidance.hotZonesNow.slice(0, 3).map((hz) => (
                    <span
                      key={hz.id}
                      className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white/[0.04] border border-white/10 text-slate-200"
                    >
                      {hz.name.split("/")[0].trim()} • {hz.score}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {guidance.upcomingWaves.slice(0, 2).map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {w.title}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {formatHourDecimal(w.startHour)}–{formatHourDecimal(w.endHour)}
                        {w.highwayDelayMinutes > 0
                          ? ` • +${w.highwayDelayMinutes}min BR`
                          : ""}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums ${
                        w.status === "active"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      }`}
                    >
                      {w.status === "active"
                        ? "ATIVA"
                        : `em ${Math.max(1, w.minutesToPeak)}m`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. BANNER DE AUTOMAÇÃO ANDROID + BANCADA DE TESTE RECOLHÍVEL */}
      <section className="rounded-3xl border border-white/10 bg-[#0B0F17] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Leitura Automática Uber & 99 (Sem Digitação)
              </h3>
              <p className="text-xs text-slate-400">
                No uso real, o app Android lê cada chamada direto da tela e atualiza o turno sozinho. Use a bancada abaixo apenas se quiser simular o algoritmo agora.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSimulator((v) => !v)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-white/15 bg-white/5 hover:bg-white/10 text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            {showSimulator ? "Fechar Bancada de Teste" : "Testar Semáforo / Simular"}
            {showSimulator ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {showSimulator && (
          <div className="pt-3 border-t border-white/10 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {RIDE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setOffer(p.offer)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 cursor-pointer transition"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    App / Categoria
                  </label>
                  <select
                    value={offer.platform}
                    onChange={(e) =>
                      setOffer({
                        ...offer,
                        platform: e.target.value as PlatformCategory,
                      })
                    }
                    className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    {(Object.keys(PLATFORM_LABELS) as PlatformCategory[]).map(
                      (k) => (
                        <option key={k} value={k}>
                          {PLATFORM_LABELS[k]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Origem
                  </label>
                  <select
                    value={offer.originZoneId}
                    onChange={(e) =>
                      setOffer({ ...offer, originZoneId: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    {FLORIPA_MICROZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Destino
                  </label>
                  <select
                    value={offer.destinationZoneId}
                    onChange={(e) =>
                      setOffer({ ...offer, destinationZoneId: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white"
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
                    Valor (R$)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="5"
                    value={offer.fareBrl}
                    onChange={(e) =>
                      setOffer({
                        ...offer,
                        fareBrl: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Embarque (km)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={offer.pickupKm}
                    onChange={(e) =>
                      setOffer({
                        ...offer,
                        pickupKm: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Viagem (km) / Minutos
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={offer.tripKm}
                      onChange={(e) =>
                        setOffer({
                          ...offer,
                          tripKm: Number(e.target.value) || 0,
                        })
                      }
                      className="w-1/2 rounded-xl bg-[#05070A] border border-white/15 px-2.5 py-2 text-sm text-white tabular-nums"
                    />
                    <input
                      type="number"
                      step="1"
                      min="2"
                      value={offer.durationMinutes}
                      onChange={(e) =>
                        setOffer({
                          ...offer,
                          durationMinutes: Number(e.target.value) || 1,
                        })
                      }
                      className="w-1/2 rounded-xl bg-[#05070A] border border-white/15 px-2.5 py-2 text-sm text-white tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div
                className={`lg:col-span-5 rounded-2xl border-2 p-4 space-y-3 transition-all ${verdictColor}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {evaluation.verdict === "green" ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : evaluation.verdict === "yellow" ? (
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-400" />
                    )}
                    <span className="font-bold text-sm text-white">
                      {evaluation.headline}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold tabular-nums ${verdictBadge}`}
                  >
                    {evaluation.score}/100
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-[#05070A]/75 rounded-xl p-2.5 border border-white/10">
                  <div>
                    <p className="text-[10px] text-slate-400">Líquido</p>
                    <p className="text-sm font-bold text-emerald-300 tabular-nums">
                      R$ {evaluation.netContributionBrl.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">R$/h Real</p>
                    <p className="text-sm font-bold text-white tabular-nums">
                      R$ {evaluation.netPerHourBrl.toFixed(0)}/h
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">Tempo Prev.</p>
                    <p className="text-sm font-bold text-cyan-300 tabular-nums">
                      {evaluation.estimatedAdjustedMinutes} min
                    </p>
                  </div>
                </div>

                <ul className="space-y-1 text-xs text-slate-200">
                  {evaluation.reasons.map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-cyan-400">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                  {evaluation.warningNote && (
                    <li className="text-amber-300 font-medium">
                      ⚠ {evaluation.warningNote}
                    </li>
                  )}
                  {evaluation.opportunityAlert && (
                    <li className="text-cyan-300 font-medium">
                      💎 {evaluation.opportunityAlert}
                    </li>
                  )}
                </ul>

                <button
                  type="button"
                  disabled={saving}
                  onClick={handleAcceptAndLog}
                  className="w-full py-2.5 px-4 rounded-xl bg-white text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-slate-200 transition cursor-pointer disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  {saving
                    ? "Registrando no turno..."
                    : "Simular Aceite → Somar no Turno"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
