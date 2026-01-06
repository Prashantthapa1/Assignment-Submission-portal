
export interface PaginatedResult<T>{
    data: T[];
    pagination: {
        total: number;
        limit: number;
        page: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
};