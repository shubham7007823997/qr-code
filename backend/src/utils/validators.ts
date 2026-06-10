import Joi from "joi";

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  firebaseIdToken: Joi.string().optional()
});

export const vehicleSchema = Joi.object({
  vehicleNumber: Joi.string().trim().uppercase().min(4).max(20).required(),
  driverName: Joi.string().trim().min(2).max(100).required(),
  driverMobile: Joi.string().pattern(/^[0-9+\-\s]{8,20}$/).required(),
  driverPhoto: Joi.string().uri().allow("").optional(),
  vehicleType: Joi.string().trim().min(2).max(50).required(),
  companyName: Joi.string().trim().max(120).allow("").optional(),
  insuranceNumber: Joi.string().trim().max(80).allow("").optional(),
  insuranceExpiry: Joi.string().isoDate().allow("").optional(),
  emergencyContact: Joi.string().pattern(/^[0-9+\-\s]{8,20}$/).required(),
  address: Joi.string().trim().max(300).allow("").optional(),
  notes: Joi.string().trim().max(1000).allow("").optional()
});
