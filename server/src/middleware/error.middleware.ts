import { isDevelopment } from "@/config/env.config";
import { ApiError } from "@/utils/ApiError";
import { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import { ZodError } from "zod";

interface ErrorResponse {
    success: false,
    statusCode: number;
    code: string;
    message: string;
    errors?: Array<{ field?: string, message: string}>;
    stack?: string;
    timestamp: string;
    path: string;
};

export const ErrorHandler: ErrorRequestHandler = ( 
    err: Error,
    req: Request, 
    res: Response, 
    _next: NextFunction
 ): void=> {
    let error: ApiError;

    if(err instanceof ZodError) {
        const errors = err.issues.map((e) => ({
            field: e.path.join("."),
            message: e.message,
        }));
        error = ApiError.badRequest("Validation failed", errors)
    }
    else if(err instanceof ApiError) {
        error = err;
    }
    else if((err as NodeJS.ErrnoException).code === 'ER_DUP_ENTRY') {
        error = ApiError.conflict("Resource already exists");
    }
    else if((err as NodeJS.ErrnoException).code === 'ER_NO_REERENCE_ROW_2') {
        error = ApiError.badRequest("Referenced resource not found");
    } else if(err instanceof SyntaxError && 'body' in err && (err as any).type === 'entity.parse.field') {
        error = ApiError.badRequest("Invalid JSON in request body");
    } else {
        console.error("Unhanlded error: ", err);
        error = ApiError.internal(
            isDevelopment ? err.message : "An unknown error occurred"
        );
    };

    const response: ErrorResponse = {
        success: false,
        statusCode: error.statusCode,
        code: error.code,
        message: error.message,
        timestamp: new Date().toISOString(),
        path: req.originalUrl
    };

    if(error.errors.length > 0) {
        response.errors = error.errors;
    }

    if(isDevelopment && error.stack) {
        response.stack = error.stack;
    }

    if(error.statusCode >= 500) {
        console.error(`Error in url: ${req.method} ${req.path}`, err);
    }

    res.status(error.statusCode).json(response);
}