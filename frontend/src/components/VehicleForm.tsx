import { Save } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { Button } from "./Button";
import type { Vehicle, VehicleInput } from "../types/vehicle";

const emptyVehicle: VehicleInput = {
  vehicleNumber: "",
  driverName: "",
  driverMobile: "",
  driverPhoto: "",
  vehicleType: "Car",
  companyName: "",
  insuranceNumber: "",
  insuranceExpiry: "",
  emergencyContact: "",
  address: "",
  notes: ""
};

interface Props {
  selected?: Vehicle;
  onSubmit: (vehicle: VehicleInput) => Promise<void>;
  onCancel: () => void;
}

export const VehicleForm = ({ selected, onSubmit, onCancel }: Props) => {
  const [form, setForm] = useState<VehicleInput>(selected ?? emptyVehicle);
  const [saving, setSaving] = useState(false);

  const update = (key: keyof VehicleInput, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit(form);
      if (!selected) setForm(emptyVehicle);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 border-b border-line bg-white p-4 lg:grid-cols-2">
      {selected ? (
        <div className="lg:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Editing</span>
          <div className="font-semibold text-ink">{selected.id} keeps the same QR URL forever.</div>
        </div>
      ) : null}
      <Field label="Vehicle Number" value={form.vehicleNumber} onChange={(v) => update("vehicleNumber", v)} required />
      <Field label="Driver Name" value={form.driverName} onChange={(v) => update("driverName", v)} required />
      <Field label="Driver Mobile" value={form.driverMobile} onChange={(v) => update("driverMobile", v)} required />
      <Field label="Emergency Contact" value={form.emergencyContact} onChange={(v) => update("emergencyContact", v)} required />
      <Field label="Vehicle Type" value={form.vehicleType} onChange={(v) => update("vehicleType", v)} required />
      <Field label="Company Name" value={form.companyName ?? ""} onChange={(v) => update("companyName", v)} />
      <Field label="Insurance Number" value={form.insuranceNumber ?? ""} onChange={(v) => update("insuranceNumber", v)} />
      <Field label="Insurance Expiry" type="date" value={form.insuranceExpiry ?? ""} onChange={(v) => update("insuranceExpiry", v)} />
      <Field label="Driver Photo URL" value={form.driverPhoto ?? ""} onChange={(v) => update("driverPhoto", v)} />
      <Field label="Address" value={form.address ?? ""} onChange={(v) => update("address", v)} />
      <label className="grid gap-1 lg:col-span-2">
        <span className="text-sm font-medium text-slate-700">Notes</span>
        <textarea
          className="min-h-24 rounded-md border border-line px-3 py-2 outline-none focus:border-brand"
          value={form.notes ?? ""}
          onChange={(event) => update("notes", event.target.value)}
        />
      </label>
      <div className="flex gap-2 lg:col-span-2">
        <Button type="submit" disabled={saving} icon={<Save size={17} />}>
          {saving ? "Saving" : selected ? "Update Vehicle" : "Add Vehicle"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

const Field = ({
  label,
  value,
  onChange,
  type = "text",
  required = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) => (
  <label className="grid gap-1">
    <span className="text-sm font-medium text-slate-700">{label}</span>
    <input
      className="h-10 rounded-md border border-line px-3 outline-none focus:border-brand"
      type={type}
      value={value}
      required={required}
      onChange={(event) => onChange(event.target.value)}
    />
  </label>
);
