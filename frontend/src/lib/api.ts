import type { Vehicle, VehicleInput } from "../types/vehicle";

const configuredApiUrl = import.meta.env.VITE_API_URL || "";
const browserHost = typeof window === "undefined" ? "localhost" : window.location.hostname;
const isLocalBrowser = ["localhost", "127.0.0.1", "::1"].includes(browserHost);
const useDemoMode = !configuredApiUrl || (configuredApiUrl.includes("localhost") && !isLocalBrowser);
const API_URL = configuredApiUrl || "http://localhost:8080/api";
const tokenKey = "dvqm_token";
const demoVehiclesKey = "dvqm_demo_vehicles";
const demoCounterKey = "dvqm_demo_counter";

export const authStore = {
  get token() {
    return localStorage.getItem(tokenKey);
  },
  set token(value: string | null) {
    if (value) localStorage.setItem(tokenKey, value);
    else localStorage.removeItem(tokenKey);
  }
};

const demoQrUrl = (id: string) => {
  const origin = typeof window === "undefined" ? "https://example.com" : window.location.origin;
  const base = import.meta.env.BASE_URL ?? "/";
  return `${origin}${base.replace(/\/?$/, "/")}vehicle/${id}`;
};

const demoSeed = (): Vehicle[] => [
  {
    id: "VH10001",
    vehicleNumber: "MH43CG4388",
    driverName: "Shubham Gupta",
    driverMobile: "9876543210",
    driverPhoto: "",
    vehicleType: "Car",
    companyName: "Acme Logistics",
    insuranceNumber: "INS123",
    insuranceExpiry: "2027-12-31",
    emergencyContact: "9876543211",
    address: "Navi Mumbai, Maharashtra",
    notes: "Demo vehicle. Edit this record and scan the same QR URL to see updated data.",
    qrUrl: demoQrUrl("VH10001"),
    scanCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const readDemoVehicles = () => {
  const stored = localStorage.getItem(demoVehiclesKey);
  if (stored) return JSON.parse(stored) as Vehicle[];
  const seeded = demoSeed();
  localStorage.setItem(demoVehiclesKey, JSON.stringify(seeded));
  localStorage.setItem(demoCounterKey, "10001");
  return seeded;
};

const writeDemoVehicles = (vehicles: Vehicle[]) => {
  localStorage.setItem(demoVehiclesKey, JSON.stringify(vehicles));
};

const nextDemoId = () => {
  const next = Number(localStorage.getItem(demoCounterKey) ?? "10001") + 1;
  localStorage.setItem(demoCounterKey, String(next));
  return `VH${next}`;
};

const demoApi = {
  login: async (email: string, password: string) => {
    if (!email.includes("@") || password.length < 8) throw new Error("Use any email and 8+ character password in demo mode");
    return { token: `demo-token-${Date.now()}`, user: { email } };
  },
  vehicles: async (search = "") => {
    const vehicles = readDemoVehicles();
    const query = search.toLowerCase();
    if (!query) return vehicles;
    return vehicles.filter((vehicle) =>
      [vehicle.id, vehicle.vehicleNumber, vehicle.driverName, vehicle.driverMobile, vehicle.companyName]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  },
  vehicle: async (id: string, trackScan = false) => {
    const vehicles = readDemoVehicles();
    const index = vehicles.findIndex((vehicle) => vehicle.id === id);
    if (index < 0) throw new Error("Vehicle not found");
    if (trackScan) {
      vehicles[index] = {
        ...vehicles[index],
        scanCount: vehicles[index].scanCount + 1,
        lastScannedAt: new Date().toISOString()
      };
      writeDemoVehicles(vehicles);
    }
    return vehicles[index];
  },
  createVehicle: async (payload: VehicleInput) => {
    const vehicles = readDemoVehicles();
    const id = nextDemoId();
    const timestamp = new Date().toISOString();
    const vehicle: Vehicle = {
      id,
      ...payload,
      qrUrl: demoQrUrl(id),
      scanCount: 0,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    writeDemoVehicles([vehicle, ...vehicles]);
    return vehicle;
  },
  updateVehicle: async (id: string, payload: VehicleInput) => {
    const vehicles = readDemoVehicles();
    const index = vehicles.findIndex((vehicle) => vehicle.id === id);
    if (index < 0) throw new Error("Vehicle not found");
    vehicles[index] = {
      ...vehicles[index],
      ...payload,
      id,
      qrUrl: vehicles[index].qrUrl,
      scanCount: vehicles[index].scanCount,
      createdAt: vehicles[index].createdAt,
      updatedAt: new Date().toISOString()
    };
    writeDemoVehicles(vehicles);
    return vehicles[index];
  },
  deleteVehicle: async (id: string) => {
    writeDemoVehicles(readDemoVehicles().filter((vehicle) => vehicle.id !== id));
  },
  importVehicles: async (file: File) => {
    const text = await file.text();
    const rows = text.split(/\r?\n/).filter(Boolean);
    const headers = rows.shift()?.split(",").map((header) => header.trim()) ?? [];
    const created: Vehicle[] = [];
    for (const row of rows) {
      const values = row.split(",");
      const payload = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])) as VehicleInput;
      created.push(await demoApi.createVehicle(payload));
    }
    return { count: created.length, vehicles: created };
  }
};

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (authStore.token) headers.set("Authorization", `Bearer ${authStore.token}`);

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(payload.message ?? "Request failed");
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
};

export const api = {
  isDemoMode: useDemoMode,
  login: (email: string, password: string, firebaseIdToken?: string) =>
    useDemoMode ?
      demoApi.login(email, password) :
    request<{ token: string; user: { email: string } }>("/login", {
      method: "POST",
      body: JSON.stringify({ email, password, firebaseIdToken })
    }),
  vehicles: (search = "") =>
    useDemoMode ? demoApi.vehicles(search) : request<Vehicle[]>(`/vehicles?search=${encodeURIComponent(search)}`),
  vehicle: (id: string, trackScan = false) =>
    useDemoMode ?
      demoApi.vehicle(id, trackScan) :
    request<Vehicle>(`/vehicles/${id}${trackScan ? "?trackScan=true" : ""}`),
  createVehicle: (payload: VehicleInput) =>
    useDemoMode ?
      demoApi.createVehicle(payload) :
    request<Vehicle>("/vehicles", { method: "POST", body: JSON.stringify(payload) }),
  updateVehicle: (id: string, payload: VehicleInput) =>
    useDemoMode ?
      demoApi.updateVehicle(id, payload) :
    request<Vehicle>(`/vehicles/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteVehicle: (id: string) =>
    useDemoMode ? demoApi.deleteVehicle(id) : request<void>(`/vehicles/${id}`, { method: "DELETE" }),
  importVehicles: (file: File) => {
    if (useDemoMode) return demoApi.importVehicles(file);
    const formData = new FormData();
    formData.append("file", file);
    return request<{ count: number; vehicles: Vehicle[] }>("/vehicles/bulk/import", {
      method: "POST",
      body: formData
    });
  },
  assetUrl: (path: string) => `${API_URL}${path}`
};
