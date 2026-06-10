import multer from "multer";
import { Router } from "express";
import {
  bulkImportController,
  createVehicleController,
  deleteVehicleController,
  getVehicleController,
  listVehiclesController,
  qrPdfController,
  qrPngController,
  updateVehicleController
} from "../controllers/vehicle.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/async-handler.js";
import { vehicleSchema } from "../utils/validators.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

export const vehicleRouter = Router();

vehicleRouter.get("/:id", asyncHandler(getVehicleController));
vehicleRouter.get("/", requireAuth, asyncHandler(listVehiclesController));
vehicleRouter.post("/", requireAuth, validate(vehicleSchema), asyncHandler(createVehicleController));
vehicleRouter.put("/:id", requireAuth, validate(vehicleSchema), asyncHandler(updateVehicleController));
vehicleRouter.delete("/:id", requireAuth, asyncHandler(deleteVehicleController));
vehicleRouter.get("/:id/qrcode", requireAuth, asyncHandler(qrPngController));
vehicleRouter.get("/:id/qrcode.pdf", requireAuth, asyncHandler(qrPdfController));
vehicleRouter.post("/bulk/import", requireAuth, upload.single("file"), asyncHandler(bulkImportController));
