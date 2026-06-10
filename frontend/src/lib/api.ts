import type { Vehicle, VehicleInput } from "../types/vehicle";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const tokenKey = "dvqm_token";

export const authStore = {
  get token() {
    return localStorage.getItem(tokenKey);
  },
  set token(value: string | null) {
    if (value) localStorage.setItem(tokenKey, value);
    else localStorage.removeItem(tokenKey);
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
  login: (email: string, password: string, firebaseIdToken?: string) =>
    request<{ token: string; user: { email: string } }>("/login", {
      method: "POST",
      body: JSON.stringify({ email, password, firebaseIdToken })
    }),
  vehicles: (search = "") => request<Vehicle[]>(`/vehicles?search=${encodeURIComponent(search)}`),
  vehicle: (id: string, trackScan = false) =>
    request<Vehicle>(`/vehicles/${id}${trackScan ? "?trackScan=true" : ""}`),
  createVehicle: (payload: VehicleInput) =>
    request<Vehicle>("/vehicles", { method: "POST", body: JSON.stringify(payload) }),
  updateVehicle: (id: string, payload: VehicleInput) =>
    request<Vehicle>(`/vehicles/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteVehicle: (id: string) => request<void>(`/vehicles/${id}`, { method: "DELETE" }),
  importVehicles: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<{ count: number; vehicles: Vehicle[] }>("/vehicles/bulk/import", {
      method: "POST",
      body: formData
    });
  },
  assetUrl: (path: string) => `${API_URL}${path}`
};
