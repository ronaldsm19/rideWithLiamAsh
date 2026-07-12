import type { Metadata } from "next";
import AdminHeader from "@/components/admin/AdminHeader";
import FormularioRide from "@/components/admin/FormularioRide";

export const metadata: Metadata = { title: "Nuevo ride" };
export const dynamic = "force-dynamic";

export default function NuevoRidePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <AdminHeader titulo="Nuevo ride" back={{ href: "/admin/rides", label: "Rides" }} />
      <FormularioRide />
    </main>
  );
}
