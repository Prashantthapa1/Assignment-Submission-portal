
export type ERROR_CODE = 
    "VALIDATION_ERROR"
    | "AUTHENTICATION_ERROR"
    | "AUTHORIZATION_ERROR" 
    | "RATE_LIMIT"
    | "NOT_FOUND"
    | "CONFLICT"
    | "INTERNAL_ERROR";

interface ErrorDetails{
    fields?: string;
    message: string
};

export class ApiError extends Error {
    public readonly statusCode: number;
    public readonly code:ERROR_CODE;
    public readonly isOperational: boolean;
    public readonly errors:ErrorDetails[] = [];

    constructor (
        statusCode: number,
        message: string,
        code:ERROR_CODE = "INTERNAL_ERROR",
        errors:ErrorDetails[] = [],
        isOperational = true,
        stack = ''
    ) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.errors = errors;
        this.isOperational = isOperational;

        if(stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }

        Object.setPrototypeOf(this, ApiError.prototype);
    }

    static badRequest(message = "Validation Error", errors:ErrorDetails[] = []):ApiError {
        return new ApiError(400, message, "VALIDATION_ERROR", errors)
    }
    
    static unauthorized(message = "Unauthorized"):ApiError {
        return new ApiError(401, message, "AUTHENTICATION_ERROR");
    };

    static forbidden(message = "Access denied"):ApiError {
        return new ApiError(403, message, "AUTHORIZATION_ERROR");
    };

    static notFound(message ="Not found"):ApiError {
        return new ApiError(404, message, "NOT_FOUND");
    };

    static conflict(message = "Duplicate entry"):ApiError {
        return new ApiError(409, message, "CONFLICT");
    };

    static rateLimit(message="Request exceed"):ApiError {
        return new ApiError(429, message, "RATE_LIMIT");
    };

    static internal(message="Internal error"):ApiError {
        return new ApiError(500, message, "INTERNAL_ERROR");
    };
}