import { AlertCircle, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { api } from "../lib/api";
import type { Vehicle } from "../types/vehicle";

export const VehiclePublicPage = () => {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    api.vehicle(id, true).then(setVehicle).catch((err) => setError(err instanceof Error ? err.message : "Vehicle not found"));
  }, [id]);

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-100 p-4">
        <div className="rounded-lg border border-line bg-white p-6 text-center">
          <AlertCircle className="mx-auto text-alert" />
          <h1 className="mt-3 text-xl font-bold">Vehicle record unavailable</h1>
          <p className="mt-1 text-sm text-slate-600">{error}</p>
        </div>
      </main>
    );
  }

  if (!vehicle) {
    return <main className="grid min-h-screen place-items-center bg-slate-100 text-slate-600">Loading vehicle details...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-ink">
      <section className="mx-auto max-w-3xl overflow-hidden rounded-lg border border-line bg-white shadow-sm">
        <div className="bg-brand p-5 text-white">
          <div className="text-sm opacity-90">{vehicle.id}</div>
          <h1 className="text-3xl font-bold">{vehicle.vehicleNumber}</h1>
          <p>{vehicle.vehicleType} {vehicle.companyName ? `- ${vehicle.companyName}` : ""}</p>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-[140px_1fr]">
          <div className="h-32 w-32 overflow-hidden rounded-md border border-line bg-slate-100">
            {vehicle.driverPhoto ? <img className="h-full w-full object-cover" src={vehicle.driverPhoto} alt={vehicle.driverName} /> : null}
          </div>
          <div>
            <h2 className="text-xl font-bold">{vehicle.driverName}</h2>
            <p className="text-sm text-slate-600">Current assigned driver</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${vehicle.driverMobile}`}>
                <Button type="button" icon={<Phone size={17} />}>Call Driver</Button>
              </a>
              <a href={`tel:${vehicle.emergencyContact}`}>
                <Button type="button" variant="danger" icon={<Phone size={17} />}>Emergency Call</Button>
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-3 border-t border-line p-5 md:grid-cols-2">
          <Info label="Driver Mobile" value={vehicle.driverMobile} />
          <Info label="Emergency Contact" value={vehicle.emergencyContact} />
          <Info label="Insurance Number" value={vehicle.insuranceNumber || "Not provided"} />
          <Info label="Insurance Expiry" value={vehicle.insuranceExpiry || "Not provided"} />
          <Info label="Address" value={vehicle.address || "Not provided"} wide />
          <Info label="Notes" value={vehicle.notes || "No notes"} wide />
        </div>

        {vehicle.address ? (
          <div className="border-t border-line p-5">
            <a className="inline-flex items-center gap-2 text-sm font-semibold text-brand" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(vehicle.address)}`} target="_blank" rel="noreferrer">
              <MapPin size={17} /> Open address in Google Maps
            </a>
          </div>
        ) : null}
      </section>
    </main>
  );
};

const Info = ({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) => (
  <div className={wide ? "md:col-span-2" : ""}>
    <div className="text-xs font-semibold uppercase text-slate-500">{label}</div>
    <div className="mt-1 break-words text-sm">{value}</div>
  </div>
);
