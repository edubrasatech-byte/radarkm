"use client";

import { useMemo, useState } from "react";
import { Car, Check, DollarSign, Fuel, Save, ShieldCheck } from "lucide-react";
import {
  calculateEconomics,
  FUEL_TYPE_LABELS,
  FUEL_UNIT_LABELS,
  PLATFORM_LABELS,
  VEHICLE_PRESETS,
} from "@/lib/economics";
import { FLORIPA_MICROZONES } from "@/lib/floripa-zones";
import type {
  DriverProfile,
  FuelType,
  OwnershipRegime,
  PlatformCategory,
} from "@/lib/types";

interface ProfileSettingsViewProps {
  profile: DriverProfile;
  onSaveProfile: (next: DriverProfile) => Promise<void>;
}

export function ProfileSettingsView({
  profile,
  onSaveProfile,
}: ProfileSettingsViewProps) {
  const [draft, setDraft] = useState<DriverProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const econ = useMemo(() => calculateEconomics(draft), [draft]);

  function updateVehicle<K extends keyof DriverProfile["vehicle"]>(
    key: K,
    val: DriverProfile["vehicle"][K]
  ) {
    setDraft((prev) => ({
      ...prev,
      vehicle: {
        ...prev.vehicle,
        [key]: val,
      },
    }));
  }

  function handleRegimeChange(regime: OwnershipRegime) {
    setDraft((prev) => ({
      ...prev,
      vehicle: {
        ...prev.vehicle,
        ownershipRegime: regime,
        // No alugado a locadora cobre manutenção/pneus/depreciação
        maintenancePerKmBrl:
          regime === "rented" ? 0 : prev.vehicle.maintenancePerKmBrl || 0.14,
        tiresPerKmBrl:
          regime === "rented" ? 0 : prev.vehicle.tiresPerKmBrl || 0.05,
        depreciationPerKmBrl:
          regime === "rented" ? 0 : prev.vehicle.depreciationPerKmBrl || 0.22,
      },
    }));
  }

  function toggleCategory(cat: PlatformCategory) {
    const current = draft.vehicle.enabledCategories;
    const exists = current.includes(cat);
    const next = exists
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    if (next.length === 0) return;
    updateVehicle("enabledCategories", next);
  }

  function applyPreset(presetKey: string) {
    const preset = VEHICLE_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    setDraft((prev) => ({
      ...prev,
      ...preset.profilePatch,
      vehicle: { ...preset.profilePatch.vehicle },
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile(draft);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  const unitLabel = FUEL_UNIT_LABELS[draft.vehicle.fuelType];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* PRESETS PARA TESTAR MULTI-PERFIL SaaS */}
      <section className="rounded-3xl border border-white/10 bg-[#0B0F17] p-5 space-y-3">
        <div>
          <h2 className="text-base font-bold text-white">
            Perfil Adaptativo do Motorista & Veículo
          </h2>
          <p className="text-xs text-slate-400">
            Cadastre qualquer veículo (alugado, próprio ou financiado). Toda a estratégia de corrida curta vs. longa, break-even e semáforo se molda automaticamente.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {VEHICLE_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => applyPreset(p.key)}
              className="text-left rounded-2xl border border-white/10 bg-[#05070A] hover:border-cyan-400/60 p-3.5 transition cursor-pointer"
            >
              <p className="text-xs font-bold text-white">{p.title}</p>
              <p className="text-[11px] text-slate-400 mt-1">{p.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* FORMULÁRIO EDITÁVEL */}
        <div className="lg:col-span-8 rounded-3xl border border-white/10 bg-[#0B0F17] p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Nome do Motorista
              </label>
              <input
                value={draft.driverName}
                onChange={(e) =>
                  setDraft({ ...draft, driverName: e.target.value })
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Modelo do Carro
              </label>
              <input
                value={draft.vehicle.label}
                onChange={(e) => updateVehicle("label", e.target.value)}
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          {/* REGIME DE POSSE */}
          <div>
            <label className="block text-xs text-slate-400 mb-2">
              Regime do Veículo
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "rented", label: "Alugado (Sem Manutenção)" },
                  { id: "owned", label: "Próprio Quitado" },
                  { id: "financed", label: "Financiado" },
                ] as Array<{ id: OwnershipRegime; label: string }>
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRegimeChange(r.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    draft.vehicle.ownershipRegime === r.id
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                      : "bg-[#05070A] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* CUSTOS FIXOS E COMBUSTÍVEL */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Combustível / Energia
              </label>
              <select
                value={draft.vehicle.fuelType}
                onChange={(e) =>
                  updateVehicle("fuelType", e.target.value as FuelType)
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white"
              >
                {(Object.keys(FUEL_TYPE_LABELS) as FuelType[]).map((f) => (
                  <option key={f} value={f}>
                    {FUEL_TYPE_LABELS[f]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Consumo Real (km/{unitLabel})
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                value={draft.vehicle.consumptionKmPerUnit}
                onChange={(e) =>
                  updateVehicle(
                    "consumptionKmPerUnit",
                    Number(e.target.value) || 1
                  )
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Preço/{unitLabel} (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                value={draft.vehicle.fuelPriceBrl}
                onChange={(e) =>
                  updateVehicle("fuelPriceBrl", Number(e.target.value) || 0)
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            {draft.vehicle.ownershipRegime === "rented" && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Aluguel Semanal (R$)
                </label>
                <input
                  type="number"
                  step="10"
                  min="0"
                  value={draft.vehicle.weeklyRentalBrl}
                  onChange={(e) =>
                    updateVehicle("weeklyRentalBrl", Number(e.target.value) || 0)
                  }
                  className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
                />
              </div>
            )}

            {draft.vehicle.ownershipRegime === "financed" && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Parcela Mensal (R$)
                </label>
                <input
                  type="number"
                  step="50"
                  min="0"
                  value={draft.vehicle.monthlyFinancingBrl}
                  onChange={(e) =>
                    updateVehicle(
                      "monthlyFinancingBrl",
                      Number(e.target.value) || 0
                    )
                  }
                  className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Dias Rodados / Semana
              </label>
              <input
                type="number"
                min="1"
                max="7"
                value={draft.vehicle.workingDaysPerWeek}
                onChange={(e) =>
                  updateVehicle(
                    "workingDaysPerWeek",
                    Math.min(7, Math.max(1, Number(e.target.value) || 1))
                  )
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Extras Fixos / Mês (Lavagem/Seg.)
              </label>
              <input
                type="number"
                step="10"
                min="0"
                value={draft.vehicle.monthlyFixedOverheadBrl}
                onChange={(e) =>
                  updateVehicle(
                    "monthlyFixedOverheadBrl",
                    Number(e.target.value) || 0
                  )
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>
          </div>

          {draft.vehicle.ownershipRegime !== "rented" && (
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/10">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Manutenção / km (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={draft.vehicle.maintenancePerKmBrl}
                  onChange={(e) =>
                    updateVehicle(
                      "maintenancePerKmBrl",
                      Number(e.target.value) || 0
                    )
                  }
                  className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Pneus / km (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={draft.vehicle.tiresPerKmBrl}
                  onChange={(e) =>
                    updateVehicle("tiresPerKmBrl", Number(e.target.value) || 0)
                  }
                  className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Depreciação / km (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={draft.vehicle.depreciationPerKmBrl}
                  onChange={(e) =>
                    updateVehicle(
                      "depreciationPerKmBrl",
                      Number(e.target.value) || 0
                    )
                  }
                  className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
                />
              </div>
            </div>
          )}

          {/* METAS E CATEGORIAS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Meta KM / Dia
              </label>
              <input
                type="number"
                step="10"
                min="30"
                value={draft.dailyKmTarget}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    dailyKmTarget: Number(e.target.value) || 100,
                  })
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Meta Lucro Líq/Dia
              </label>
              <input
                type="number"
                step="10"
                min="50"
                value={draft.dailyNetProfitTargetBrl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    dailyNetProfitTargetBrl: Number(e.target.value) || 100,
                  })
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Piso R$/km Líquido
              </label>
              <input
                type="number"
                step="0.05"
                min="0.5"
                value={draft.minNetBrlPerKm}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    minNetBrlPerKm: Number(e.target.value) || 1,
                  })
                }
                className="w-full rounded-xl bg-[#05070A] border border-white/15 px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Bairro Base
              </label>
              <select
                value={draft.homeZoneId}
                onChange={(e) =>
                  setDraft({ ...draft, homeZoneId: e.target.value })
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
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-2">
              Categorias Habilitadas (Uber & 99)
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PLATFORM_LABELS) as PlatformCategory[]).map((cat) => {
                const active = draft.vehicle.enabledCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      active
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                        : "bg-[#05070A] border-white/10 text-slate-400"
                    }`}
                  >
                    {PLATFORM_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer"
          >
            {savedToast ? (
              <>
                <Check className="w-4 h-4" /> Perfil Salvo e Recalculado!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />{" "}
                {saving
                  ? "Salvando..."
                  : "Salvar Perfil & Recalcular Copiloto"}
              </>
            )}
          </button>
        </div>

        {/* RAIO-X EM TEMPO REAL */}
        <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#0B0F17] p-5 space-y-4">
          <div className="flex items-center gap-2 text-cyan-300">
            <Car className="w-5 h-5" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              Raio-X Econômico Ao Vivo
            </h3>
          </div>

          <div className="space-y-2.5">
            <div className="rounded-2xl bg-[#05070A] border border-white/10 p-3.5 flex justify-between items-center">
              <span className="text-xs text-slate-400">Custo Fixo Diário</span>
              <span className="text-base font-bold text-white tabular-nums">
                R$ {econ.dailyFixedCostBrl.toFixed(2)}/dia
              </span>
            </div>

            <div className="rounded-2xl bg-[#05070A] border border-white/10 p-3.5 flex justify-between items-center">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Fuel className="w-3.5 h-3.5 text-amber-400" /> Combustível / km
              </span>
              <span className="text-base font-bold text-amber-300 tabular-nums">
                R$ {econ.fuelCostPerKmBrl.toFixed(2)}/km
              </span>
            </div>

            <div className="rounded-2xl bg-[#05070A] border border-white/10 p-3.5 flex justify-between items-center">
              <span className="text-xs text-slate-400">
                Manutenção / Desgaste
              </span>
              <span className="text-base font-bold text-emerald-300 tabular-nums">
                R$ {econ.wearCostPerKmBrl.toFixed(2)}/km
              </span>
            </div>

            <div className="rounded-2xl bg-[#05070A] border border-white/10 p-3.5 flex justify-between items-center">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Break-even p/ {draft.dailyKmTarget} km
              </span>
              <span className="text-base font-bold text-white tabular-nums">
                R$ {econ.breakEvenGrossAtTargetKmBrl.toFixed(2)}
              </span>
            </div>

            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3.5">
              <p className="text-[11px] text-emerald-300 font-bold uppercase tracking-wider">
                Meta Bruta Mínima Sugerida
              </p>
              <p className="text-xl font-extrabold text-white mt-1 tabular-nums">
                R$ {econ.recommendedMinGrossPerKmBrl.toFixed(2)}/km
              </p>
              <p className="text-[11px] text-slate-300 mt-1">
                Para pagar fixo + {draft.dailyKmTarget} km de energia/desgaste e ainda sobrar{" "}
                <strong>R$ {draft.dailyNetProfitTargetBrl.toFixed(0)}</strong> líquidos.
              </p>
            </div>
          </div>

          {econ.marginalOnlyStrategy && (
            <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/30 p-3.5 text-xs text-cyan-200 flex gap-2.5">
              <ShieldCheck className="w-5 h-5 shrink-0 text-cyan-300" />
              <div>
                <strong>Modo Carro Alugado Ativo:</strong> manutenção e depreciação zeradas no km. O algoritmo otimiza reposicionamento faturando acima do etanol e foca em bater o aluguel do dia rápido.
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
