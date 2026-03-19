import { Request, Response, NextFunction } from "express";
import { prettifyError, z } from "zod";
import { logger } from "../utils/logger";

export const globalExceptionFilter = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof z.ZodError) {
    const formattedErrors = prettifyError(err);
    logger.warn({ err: formattedErrors }, "Validation error");
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: formattedErrors,
    });
  }

  logger.error({ err, path: req.path }, "Unhandled exception");

  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal server error";

  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error" : message,
  });
};
