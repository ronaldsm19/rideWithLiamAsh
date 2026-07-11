"use client";

import { useState } from "react";
import RideCard from "@/components/RideCard";
import CompletedRideModal, { type CompletedRide } from "@/components/CompletedRideModal";

export default function CompletedRidesGrid({ rides }: { rides: CompletedRide[] }) {
  const [seleccionado, setSeleccionado] = useState<CompletedRide | null>(null);

  if (rides.length === 0) {
    return (
      <p className="text-muted">Todavía no hay rides realizados publicados. ¡Pronto los subimos!</p>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rides.map((ride) => (
          <button
            key={ride.id}
            type="button"
            onClick={() => setSeleccionado(ride)}
            className="group rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <RideCard
              variant="pasado"
              ride={{
                id: ride.id,
                titulo: ride.titulo,
                descripcion: ride.descripcion,
                fecha: ride.fecha,
                dificultad: ride.dificultad,
                distanciaKm: ride.distanciaKm,
                lugarSalidaNombre: ride.lugarSalidaNombre,
                destinoNombre: ride.destinoNombre,
                fotos: ride.fotos,
                cantidadVideos: ride.videos.length,
              }}
            />
          </button>
        ))}
      </div>

      {seleccionado && (
        <CompletedRideModal ride={seleccionado} onClose={() => setSeleccionado(null)} />
      )}
    </>
  );
}
