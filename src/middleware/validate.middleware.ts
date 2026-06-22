import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { ApiError } from "../utils/ApiError";

type ValidationSchemas = {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
};

export const validate =
  (schemas: ValidationSchemas) => (req: Request, _res: Response, next: NextFunction) => {
    for (const [location, schema] of Object.entries(schemas)) {
      if (!schema) continue;

      const result = schema.safeParse(req[location as keyof ValidationSchemas]);
      if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }));
        return next(new ApiError(400, "Validation failed", errors));
      }

      if (location === "body") req.body = result.data;
      if (location === "query") Object.assign(req.query, result.data);
      if (location === "params") Object.assign(req.params, result.data);
    }

    return next();
  };
