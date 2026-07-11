"use client";

import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type ParadaRuta = {
  nombre: string;
  descripcion: string;
  lat: string;
  lng: string;
  orden: number;
  fotos: string[];
};

export type RutaValue = {
  salidaNombre: string;
  salidaLat: string;
  salidaLng: string;
  destinoNombre: string;
  destinoLat: string;
  destinoLng: string;
  paradas: ParadaRuta[];
};

const COLOR_SALIDA = "#10b981";
const COLOR_PARADA = "#e11d2a";
const COLOR_DESTINO = "#a10e14";
const CENTRO_CR: [number, number] = [9.75, -83.75];

function crearIcono(color: string, label: string, activo: boolean) {
  const ring = activo
    ? `0 0 0 3px #fff, 0 0 0 6px ${color}`
    : `0 0 0 2px #fff, 0 3px 10px rgba(0,0,0,0.35)`;
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};color:#fff;border-radius:9999px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;box-shadow:${ring};font-family:sans-serif;">${label}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

function num(s: string): number {
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

type Punto = {
  tipo: "salida" | "parada" | "destino";
  paradaIdx?: number;
  nombre: string;
  descripcion: string;
  lat: number;
  lng: number;
};

function ClickHandler({ onClic }: { onClic: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClic(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function EditorMapaRuta({
  value,
  onChange,
}: {
  value: RutaValue;
  onChange: (patch: Partial<RutaValue>) => void;
}) {
  const [selIdx, setSelIdx] = useState(0);

  const puntos: Punto[] = [
    { tipo: "salida", nombre: value.salidaNombre, descripcion: "", lat: num(value.salidaLat), lng: num(value.salidaLng) },
    ...value.paradas.map((p, i) => ({
      tipo: "parada" as const,
      paradaIdx: i,
      nombre: p.nombre,
      descripcion: p.descripcion,
      lat: num(p.lat),
      lng: num(p.lng),
    })),
    { tipo: "destino", nombre: value.destinoNombre, descripcion: "", lat: num(value.destinoLat), lng: num(value.destinoLng) },
  ];

  function setCoords(idx: number, lat: number, lng: number) {
    const latS = lat.toFixed(6);
    const lngS = lng.toFixed(6);
    const p = puntos[idx];
    if (p.tipo === "salida") onChange({ salidaLat: latS, salidaLng: lngS });
    else if (p.tipo === "destino") onChange({ destinoLat: latS, destinoLng: lngS });
    else onChange({ paradas: value.paradas.map((pa, i) => (i === p.paradaIdx ? { ...pa, lat: latS, lng: lngS } : pa)) });
  }

  function setNombre(idx: number, nombre: string) {
    const p = puntos[idx];
    if (p.tipo === "salida") onChange({ salidaNombre: nombre });
    else if (p.tipo === "destino") onChange({ destinoNombre: nombre });
    else onChange({ paradas: value.paradas.map((pa, i) => (i === p.paradaIdx ? { ...pa, nombre } : pa)) });
  }

  function setDescripcion(paradaIdx: number, descripcion: string) {
    onChange({ paradas: value.paradas.map((pa, i) => (i === paradaIdx ? { ...pa, descripcion } : pa)) });
  }

  function agregarParada() {
    onChange({
      paradas: [...value.paradas, { nombre: "", descripcion: "", lat: "", lng: "", orden: value.paradas.length + 1, fotos: [] }],
    });
    setSelIdx(value.paradas.length + 1);
  }

  function eliminarParada(paradaIdx: number) {
    onChange({ paradas: value.paradas.filter((_, i) => i !== paradaIdx).map((p, i) => ({ ...p, orden: i + 1 })) });
    setSelIdx(0);
  }

  function moverParada(paradaIdx: number, dir: -1 | 1) {
    const next = paradaIdx + dir;
    if (next < 0 || next >= value.paradas.length) return;
    const copia = [...value.paradas];
    [copia[paradaIdx], copia[next]] = [copia[next], copia[paradaIdx]];
    onChange({ paradas: copia.map((p, i) => ({ ...p, orden: i + 1 })) });
  }

  const waypoints = puntos.filter((p) => p.lat !== 0 || p.lng !== 0);
  const linea = waypoints.map((p) => [p.lat, p.lng] as [number, number]);
  const centro = waypoints.length > 0 ? ([waypoints[0].lat, waypoints[0].lng] as [number, number]) : CENTRO_CR;
  const zoom = waypoints.length > 0 ? 10 : 7;

  let paradaContador = 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      {/* Mapa */}
      <div className="relative h-[420px] overflow-hidden rounded-2xl border border-line sm:h-[500px]">
        <MapContainer center={centro} zoom={zoom} className="absolute inset-0 h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          <ClickHandler onClic={(lat, lng) => setCoords(selIdx, +lat.toFixed(6), +lng.toFixed(6))} />

          {linea.length >= 2 && (
            <>
              <Polyline positions={linea} color={COLOR_PARADA} weight={11} opacity={0.18} />
              <Polyline positions={linea} color={COLOR_PARADA} weight={4} opacity={0.95} />
            </>
          )}

          {puntos.map((p, idx) => {
            if (p.lat === 0 && p.lng === 0) return null;
            let color = COLOR_PARADA;
            let label = "";
            if (p.tipo === "salida") {
              color = COLOR_SALIDA;
              label = "S";
            } else if (p.tipo === "destino") {
              color = COLOR_DESTINO;
              label = "D";
            } else {
              paradaContador++;
              label = String(paradaContador);
            }
            return (
              <Marker
                key={idx}
                position={[p.lat, p.lng]}
                icon={crearIcono(color, label, selIdx === idx)}
                draggable
                eventHandlers={{
                  dragend(e) {
                    const { lat, lng } = (e.target as L.Marker).getLatLng();
                    setCoords(idx, +lat.toFixed(6), +lng.toFixed(6));
                  },
                  click() {
                    setSelIdx(idx);
                  },
                }}
              >
                <Popup>
                  <strong>{p.nombre || `(${p.tipo})`}</strong>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[900] flex justify-center px-3">
          <span className="rounded-full bg-black/65 px-3.5 py-1.5 text-center text-xs text-white backdrop-blur">
            Hacé clic en el mapa para ubicar el punto seleccionado · arrastrá los marcadores para ajustar
          </span>
        </div>
      </div>

      {/* Panel de puntos */}
      <div className="space-y-2">
        {(() => {
          let pCount = 0;
          return puntos.map((p, idx) => {
            if (p.tipo === "parada") pCount++;
            const n = p.tipo === "parada" ? pCount : undefined;
            const color = p.tipo === "salida" ? COLOR_SALIDA : p.tipo === "destino" ? COLOR_DESTINO : COLOR_PARADA;
            const etiqueta = p.tipo === "salida" ? "Salida" : p.tipo === "destino" ? "Destino" : `Parada ${n}`;
            const activo = selIdx === idx;
            const tieneCoords = p.lat !== 0 || p.lng !== 0;

            return (
              <div
                key={idx}
                onClick={() => setSelIdx(idx)}
                className="cursor-pointer rounded-xl border p-3 transition-colors"
                style={{
                  borderColor: activo ? color : "var(--color-line)",
                  background: activo ? `${color}0f` : "transparent",
                }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span
                      className="grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold text-white"
                      style={{ background: color }}
                    >
                      {p.tipo === "salida" ? "S" : p.tipo === "destino" ? "D" : n}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color }}>
                      {etiqueta}
                    </span>
                  </span>
                  {p.tipo === "parada" && p.paradaIdx != null && (
                    <span className="flex items-center gap-0.5">
                      <button type="button" onClick={(e) => { e.stopPropagation(); moverParada(p.paradaIdx!, -1); }} className="rounded px-1 text-xs text-faint hover:text-fg" title="Subir">▲</button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); moverParada(p.paradaIdx!, 1); }} className="rounded px-1 text-xs text-faint hover:text-fg" title="Bajar">▼</button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); eliminarParada(p.paradaIdx!); }} className="rounded px-1 text-xs text-faint hover:text-red-600" title="Eliminar">✕</button>
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  value={p.nombre}
                  onChange={(e) => setNombre(idx, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Nombre del lugar"
                  className="field mb-1.5 !py-2 text-sm"
                />
                {p.tipo === "parada" && p.paradaIdx != null && (
                  <input
                    type="text"
                    value={p.descripcion}
                    onChange={(e) => setDescripcion(p.paradaIdx!, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder="Descripción (opcional)"
                    className="field !py-2 text-xs"
                  />
                )}

                <p className="mt-2 font-mono text-[10px]" style={{ color: tieneCoords ? `${color}` : "var(--color-faint)" }}>
                  {tieneCoords ? `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}` : activo ? "↖ Hacé clic en el mapa" : "Sin ubicación"}
                </p>
              </div>
            );
          });
        })()}

        <button
          type="button"
          onClick={agregarParada}
          className="w-full rounded-xl border border-line bg-black/[0.02] py-2.5 text-sm font-medium text-muted transition-colors hover:border-black/20 hover:text-fg"
        >
          + Agregar parada
        </button>
      </div>
    </div>
  );
}
