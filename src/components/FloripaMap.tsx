"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { FLORIPA_MICROZONES, zonesToGeoJSON } from "@/lib/floripa-zones";
import type { DemandWave, Microzone } from "@/lib/types";

interface FloripaMapProps {
  selectedZoneId: string;
  currentZoneId: string;
  focusZoneId: string;
  activeWaves: DemandWave[];
  onSelectZone: (zoneId: string) => void;
}

export function FloripaMap({
  selectedZoneId,
  currentZoneId,
  focusZoneId,
  activeWaves,
  onSelectZone,
}: FloripaMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const onSelectRef = useRef(onSelectZone);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelectZone;
  }, [onSelectZone]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let cancelled = false;

    async function initMap() {
      try {
        const maplibregl = await import("maplibre-gl");
        if (cancelled || !containerRef.current) return;

        const map = new maplibregl.Map({
          container: containerRef.current,
          style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
          center: [-48.555, -27.585],
          zoom: 10.7,
          pitch: 18,
          attributionControl: false,
        });

        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

        map.on("load", () => {
          if (cancelled) return;
          const geojson = zonesToGeoJSON(FLORIPA_MICROZONES);

          map.addSource("floripa-zones", {
            type: "geojson",
            data: geojson,
          });

          map.addLayer({
            id: "zones-fill",
            type: "fill",
            source: "floripa-zones",
            paint: {
              "fill-color": [
                "case",
                ["==", ["get", "id"], focusZoneId],
                "#06b6d4",
                [">=", ["get", "returnIndex"], 85],
                "#10b981",
                [">=", ["get", "returnIndex"], 65],
                "#f59e0b",
                "#f43f5e",
              ],
              "fill-opacity": [
                "case",
                ["==", ["get", "id"], selectedZoneId],
                0.45,
                ["==", ["get", "id"], focusZoneId],
                0.35,
                0.22,
              ],
            },
          });

          map.addLayer({
            id: "zones-outline",
            type: "line",
            source: "floripa-zones",
            paint: {
              "line-color": [
                "case",
                ["==", ["get", "id"], selectedZoneId],
                "#ffffff",
                ["==", ["get", "id"], currentZoneId],
                "#34d399",
                "rgba(255,255,255,0.28)",
              ],
              "line-width": [
                "case",
                ["==", ["get", "id"], selectedZoneId],
                2.5,
                1.2,
              ],
            },
          });

          // Hub pins: Rodoviária Rita Maria, Aeroporto FLN, Arena Opus
          const hubs: Array<{
            id: string;
            label: string;
            coords: [number, number];
            color: string;
          }> = [
            {
              id: "centro-rita-maria",
              label: "🚌 Rita Maria",
              coords: [-48.554, -27.596],
              color: "#f59e0b",
            },
            {
              id: "aeroporto-fln",
              label: "✈️ FLN",
              coords: [-48.546, -27.67],
              color: "#06b6d4",
            },
            {
              id: "arena-opus-sao-jose",
              label: "🎵 Arena Opus",
              coords: [-48.668, -27.606],
              color: "#a855f7",
            },
            {
              id: "jurere",
              label: "🎉 Jurerê",
              coords: [-48.494, -27.442],
              color: "#ec4899",
            },
          ];

          for (const hub of hubs) {
            const el = document.createElement("button");
            el.type = "button";
            el.className =
              "px-2 py-0.5 rounded-full text-[11px] font-semibold text-white shadow-lg border border-white/25 backdrop-blur-md cursor-pointer transition-transform hover:scale-105";
            el.style.backgroundColor = "rgba(11, 15, 23, 0.88)";
            el.style.borderColor = hub.color;
            el.textContent = hub.label;
            el.onclick = () => onSelectRef.current(hub.id);

            new maplibregl.Marker({ element: el })
              .setLngLat(hub.coords)
              .addTo(map);
          }

          map.on("click", "zones-fill", (e: import("maplibre-gl").MapLayerMouseEvent) => {
            const feat = e.features?.[0];
            const id = feat?.properties?.id as string | undefined;
            if (id) onSelectRef.current(id);
          });

          map.on("mouseenter", "zones-fill", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "zones-fill", () => {
            map.getCanvas().style.cursor = "";
          });

          setMapReady(true);
        });

        map.on("error", () => {
          // Keep going unless style fails completely; handled gracefully
        });

        mapRef.current = map;
      } catch {
        setMapError(true);
      }
    }

    initMap();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [currentZoneId, focusZoneId, selectedZoneId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (map.getLayer("zones-fill")) {
      map.setPaintProperty("zones-fill", "fill-color", [
        "case",
        ["==", ["get", "id"], focusZoneId],
        "#06b6d4",
        [">=", ["get", "returnIndex"], 85],
        "#10b981",
        [">=", ["get", "returnIndex"], 65],
        "#f59e0b",
        "#f43f5e",
      ]);
      map.setPaintProperty("zones-fill", "fill-opacity", [
        "case",
        ["==", ["get", "id"], selectedZoneId],
        0.48,
        ["==", ["get", "id"], focusZoneId],
        0.35,
        0.2,
      ]);
    }
    if (map.getLayer("zones-outline")) {
      map.setPaintProperty("zones-outline", "line-color", [
        "case",
        ["==", ["get", "id"], selectedZoneId],
        "#ffffff",
        ["==", ["get", "id"], currentZoneId],
        "#34d399",
        "rgba(255,255,255,0.28)",
      ]);
      map.setPaintProperty("zones-outline", "line-width", [
        "case",
        ["==", ["get", "id"], selectedZoneId],
        2.5,
        1.2,
      ]);
    }
  }, [selectedZoneId, currentZoneId, focusZoneId, mapReady]);

  if (mapError) {
    return (
      <div className="h-[360px] w-full rounded-2xl border border-white/10 bg-[#0B0F17] p-4 flex flex-col justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
            Mapa Tático Offline (Modo Lista)
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Toque em uma microzona abaixo para inspecionar retorno, pontes e estratégia:
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto max-h-[260px] mt-3">
          {FLORIPA_MICROZONES.map((z: Microzone) => (
            <button
              key={z.id}
              onClick={() => onSelectZone(z.id)}
              className={`text-left px-3 py-2 rounded-xl border text-xs transition ${
                z.id === selectedZoneId
                  ? "border-cyan-400 bg-cyan-500/15 text-white"
                  : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              <div className="font-semibold truncate">{z.name}</div>
              <div className="text-[11px] text-slate-400">
                Retorno {z.returnIndex}%
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[380px] sm:h-[430px] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#0B0F17]">
      <div ref={containerRef} className="h-full w-full" />

      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#05070A]/85 border border-emerald-500/40 text-emerald-300 backdrop-blur-md">
          ● Retorno ≥ 85%
        </span>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#05070A]/85 border border-amber-500/40 text-amber-300 backdrop-blur-md">
          ● Moderada
        </span>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#05070A]/85 border border-cyan-500/40 text-cyan-300 backdrop-blur-md">
          ● Alvo IA Agora ({activeWaves.length} ondas)
        </span>
      </div>
    </div>
  );
}
