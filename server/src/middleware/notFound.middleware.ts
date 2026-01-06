import { ApiError } from "@/utils/ApiError";
import { Request, Response, NextFunction } from "express";

export const notFound = (req: Request, _res: Response, next: NextFunction): void => {
    next(ApiError.notFound(`Route: ${req.method} ${req.originalUrl} not found` ));
};