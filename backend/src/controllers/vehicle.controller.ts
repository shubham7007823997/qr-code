import type { Request, Response } from "express";
import XLSX from "xlsx";
import { qrPngBuffer, qrStickerPdf } from "../services/qr.service.js";
import {
  bulkCreateVehicles,
  createVehicle,
  deleteVehicle,
  getVehicle,
  listVehicles,
  updateVehicle
} from "../services/vehicle.service.js";
import type { VehicleInput } from "../types/vehicle.js";

const vehicleIdFrom = (req: Request) => {
  const { id } = req.params;
  if (typeof id !== "string") {
    const error = new Error("Vehicle id is required") as Error & { statusCode: number };
    error.statusCode = 400;
    throw error;
  }
  return id;
};

export const createVehicleController = async (req: Request, res: Response) => {
  const vehicle = await createVehicle(req.body);
  res.status(201).json(vehicle);
};

export const listVehiclesController = async (req: Request, res: Response) => {
  const vehicles = await listVehicles(String(req.query.search ?? ""));
  res.json(vehicles);
};

export const getVehicleController = async (req: Request, res: Response) => {
  const trackScan = req.query.trackScan === "true";
  const vehicle = await getVehicle(vehicleIdFrom(req), trackScan);
  res.json(vehicle);
};

export const updateVehicleController = async (req: Request, res: Response) => {
  const vehicle = await updateVehicle(vehicleIdFrom(req), req.body);
  res.json(vehicle);
};

export const deleteVehicleController = async (req: Request, res: Response) => {
  await deleteVehicle(vehicleIdFrom(req));
  res.status(204).send();
};

export const qrPngController = async (req: Request, res: Response) => {
  const vehicle = await getVehicle(vehicleIdFrom(req));
  const png = await qrPngBuffer(vehicle.qrUrl);
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Content-Disposition", `attachment; filename="${vehicle.id}-qr.png"`);
  res.send(png);
};

export const qrPdfController = async (req: Request, res: Response) => {
  const vehicle = await getVehicle(vehicleIdFrom(req));
  const pdf = await qrStickerPdf(vehicle.qrUrl, vehicle.vehicleNumber, vehicle.id);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${vehicle.id}-sticker.pdf"`);
  res.send(pdf);
};

export const bulkImportController = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: "Excel file is required" });
  }

  const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<VehicleInput>(firstSheet);
  const created = await bulkCreateVehicles(rows);
  res.status(201).json({ count: created.length, vehicles: created });
};
