import type { NextFunction, Request, Response } from "express";
import type Joi from "joi";

export const validate =
  (schema: Joi.ObjectSchema) => (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      return res.status(400).json({
        message: "Validation failed",
        details: error.details.map((detail) => detail.message)
      });
    }

    req.body = value;
    return next();
  };
