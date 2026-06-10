import { FileUp, LogOut, Plus, Search, Trash2, Pencil } from "lucide-react";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { QrPreview } from "../components/QrPreview";
import { VehicleForm } from "../components/VehicleForm";
import { api, authStore } from "../lib/api";
import type { Vehicle, VehicleInput } from "../types/vehicle";

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Vehicle | undefined>();
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setVehicles(await api.vehicles(search));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load vehicles");
    }
  };

  useEffect(() => {
    if (!authStore.token) navigate("/login");
    void load();
  }, []);

  const stats = useMemo(
    () => ({
      vehicles: vehicles.length,
      scans: vehicles.reduce((sum, vehicle) => sum + vehicle.scanCount, 0),
      expiring: vehicles.filter((vehicle) => vehicle.insuranceExpiry && new Date(vehicle.insuranceExpiry) < new Date(Date.now() + 45 * 86400000)).length
    }),
    [vehicles]
  );

  const save = async (payload: VehicleInput) => {
    if (selected) {
      await api.updateVehicle(selected.id, payload);
    } else {
      await api.createVehicle(payload);
    }
    setSelected(undefined);
    setShowForm(false);
    await load();
  };

  const remove = async (vehicle: Vehicle) => {
    if (confirm(`Delete ${vehicle.vehicleNumber}?`)) {
      await api.deleteVehicle(vehicle.id);
      if (selected?.id === vehicle.id) setSelected(undefined);
      await load();
    }
  };

  const importExcel = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await api.importVehicles(file);
    await load();
    event.target.value = "";
  };

  const logout = () => {
    authStore.token = null;
    navigate("/login");
  };

  return (
    <main className="min-h-screen bg-slate-100 text-ink">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold">Dynamic Vehicle QR Manager</h1>
            <p className="text-sm text-slate-600">
              Stable QR codes, editable live vehicle records{api.isDemoMode ? " - demo data is saved in this browser" : ""}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" icon={<Plus size={17} />} onClick={() => { setSelected(undefined); setShowForm(true); }}>Add Vehicle</Button>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-semibold hover:bg-slate-50">
              <FileUp size={17} /> Import Excel
              <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={importExcel} />
            </label>
            <Button type="button" variant="secondary" icon={<LogOut size={17} />} onClick={logout}>Logout</Button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[1fr_360px]">
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          <div className="grid gap-3 border-b border-line p-4 md:grid-cols-4">
            <Metric label="Vehicles" value={stats.vehicles} />
            <Metric label="Total Scans" value={stats.scans} />
            <Metric label="Insurance Alerts" value={stats.expiring} />
            <div className="relative">
              <Search className="absolute left-3 top-3 text-slate-400" size={17} />
              <input
                className="h-10 w-full rounded-md border border-line pl-9 pr-3"
                placeholder="Search vehicles"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && void load()}
              />
            </div>
          </div>

          {showForm ? <VehicleForm selected={selected} onSubmit={save} onCancel={() => { setShowForm(false); setSelected(undefined); }} /> : null}
          {error ? <div className="m-4 rounded-md bg-red-50 p-3 text-sm text-alert">{error}</div> : null}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Driver</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Scans</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((vehicle) => (
                  <tr key={vehicle.id} className={`border-t border-line ${selected?.id === vehicle.id ? "bg-teal-50" : ""}`}>
                    <td className="px-4 py-3 font-semibold">{vehicle.id}</td>
                    <td className="px-4 py-3">{vehicle.vehicleNumber}</td>
                    <td className="px-4 py-3">{vehicle.driverName}</td>
                    <td className="px-4 py-3">{vehicle.driverMobile}</td>
                    <td className="px-4 py-3">{vehicle.vehicleType}</td>
                    <td className="px-4 py-3">{vehicle.scanCount}</td>
                    <td className="flex gap-2 px-4 py-3">
                      <Button type="button" variant="secondary" className="px-2" aria-label="Select QR" onClick={() => setSelected(vehicle)}>QR</Button>
                      <Button type="button" variant="secondary" className="px-2" aria-label="Edit" onClick={() => { setSelected(vehicle); setShowForm(true); }} icon={<Pencil size={16} />} />
                      <Button type="button" variant="danger" className="px-2" aria-label="Delete" onClick={() => void remove(vehicle)} icon={<Trash2 size={16} />} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="rounded-lg border border-line bg-white">
          {selected ? (
            <QrPreview vehicle={selected} />
          ) : (
            <div className="p-4 text-sm text-slate-600">Select a vehicle to preview, download, or print its permanent QR sticker.</div>
          )}
        </aside>
      </section>
    </main>
  );
};

const Metric = ({ label, value }: { label: string; value: number }) => (
  <div>
    <div className="text-xs font-semibold uppercase text-slate-500">{label}</div>
    <div className="text-2xl font-bold">{value}</div>
  </div>
);
