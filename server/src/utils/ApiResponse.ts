
export interface ApiResponseType<T> {
    success: boolean;
    statusCode: number;
    message: string;
    data: T | null;
    timestamp: string;
    path?: string
};

export class ApiResponse<T> implements ApiResponseType<T> {
    public readonly success: boolean;
    public readonly statusCode: number;
    public readonly message: string;
    public readonly data: T | null; 
    public readonly timestamp: string; 
    public readonly path?: string | undefined;

    constructor(
        statusCode: number,
        data: T | null,
        message = "Success",
        path?: string
    ) {
        this.success = statusCode < 400;
        this.statusCode = statusCode;
        this.message = message;
        this.data = data;
        this.timestamp = new Date().toISOString();
        this.path = path;
    };

    static success<T>(data: T | null, message="Success"):ApiResponse<T> {
        return new ApiResponse(200, data, message);
    };

    static created<T>(data: T | null, message="Created"):ApiResponse<T> {
        return new ApiResponse(201, data, message);
    };

    static noContent(message="Deleted"):ApiResponse<null> {
        return new ApiResponse(204, null, message);
    };
}