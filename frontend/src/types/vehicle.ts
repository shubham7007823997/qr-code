export interface Vehicle {
  id: string;
  vehicleNumber: string;
  driverName: string;
  driverMobile: string;
  driverPhoto?: string;
  vehicleType: string;
  companyName?: string;
  insuranceNumber?: string;
  insuranceExpiry?: string;
  emergencyContact: string;
  address?: string;
  notes?: string;
  qrUrl: string;
  scanCount: number;
  lastScannedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type VehicleInput = Omit<
  Vehicle,
  "id" | "qrUrl" | "scanCount" | "lastScannedAt" | "createdAt" | "updatedAt"
>;
