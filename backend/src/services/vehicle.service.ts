import { FieldValue, db } from "../config/firebase.js";
import type { Vehicle, VehicleInput } from "../types/vehicle.js";
import { env } from "../config/env.js";
import { nextVehicleId } from "../utils/vehicle-id.js";

const collection = db.collection("vehicles");

const now = () => new Date().toISOString();

const toVehicle = (id: string, data: FirebaseFirestore.DocumentData): Vehicle => ({
  id,
  vehicleNumber: data.vehicleNumber,
  driverName: data.driverName,
  driverMobile: data.driverMobile,
  driverPhoto: data.driverPhoto,
  vehicleType: data.vehicleType,
  companyName: data.companyName,
  insuranceNumber: data.insuranceNumber,
  insuranceExpiry: data.insuranceExpiry,
  emergencyContact: data.emergencyContact,
  address: data.address,
  notes: data.notes,
  qrUrl: data.qrUrl,
  scanCount: data.scanCount ?? 0,
  lastScannedAt: data.lastScannedAt,
  createdAt: data.createdAt,
  updatedAt: data.updatedAt
});

export const createVehicle = async (input: VehicleInput): Promise<Vehicle> => {
  const id = await nextVehicleId();
  const timestamp = now();
  const qrUrl = `${env.publicAppUrl.replace(/\/$/, "")}/vehicle/${id}`;
  const vehicle: Vehicle = {
    id,
    ...input,
    qrUrl,
    scanCount: 0,
    createdAt: timestamp,
    updatedAt: timestamp
  };

  await collection.doc(id).set(vehicle);
  return vehicle;
};

export const listVehicles = async (search?: string): Promise<Vehicle[]> => {
  const snapshot = await collection.orderBy("createdAt", "desc").limit(250).get();
  const vehicles = snapshot.docs.map((doc) => toVehicle(doc.id, doc.data()));

  if (!search) return vehicles;
  const query = search.toLowerCase();
  return vehicles.filter((vehicle) =>
    [vehicle.id, vehicle.vehicleNumber, vehicle.driverName, vehicle.driverMobile, vehicle.companyName]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query))
  );
};

export const getVehicle = async (id: string, trackScan = false): Promise<Vehicle> => {
  const ref = collection.doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists) {
    const error = new Error("Vehicle not found") as Error & { statusCode: number };
    error.statusCode = 404;
    throw error;
  }

  if (trackScan) {
    await ref.update({
      scanCount: FieldValue.increment(1),
      lastScannedAt: now()
    });
    const updated = await ref.get();
    return toVehicle(updated.id, updated.data() ?? {});
  }

  return toVehicle(snapshot.id, snapshot.data() ?? {});
};

export const updateVehicle = async (id: string, input: Partial<VehicleInput>): Promise<Vehicle> => {
  const existing = await getVehicle(id);
  await collection.doc(id).set(
    {
      ...input,
      id: existing.id,
      qrUrl: existing.qrUrl,
      createdAt: existing.createdAt,
      scanCount: existing.scanCount,
      lastScannedAt: existing.lastScannedAt,
      updatedAt: now()
    },
    { merge: true }
  );
  return getVehicle(id);
};

export const deleteVehicle = async (id: string) => {
  await getVehicle(id);
  await collection.doc(id).delete();
};

export const bulkCreateVehicles = async (inputs: VehicleInput[]) => {
  const created: Vehicle[] = [];
  for (const input of inputs) {
    created.push(await createVehicle(input));
  }
  return created;
};
