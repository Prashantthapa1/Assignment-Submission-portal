import { UserRole } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { asyncHandler } from "@/utils/asyncHandler";
import { verifyAccessToken } from "@/utils/jwt.utils";
import { Request, Response, NextFunction } from "express";


export const authenticate = asyncHandler( 
    async (req: Request, _res:Response, next: NextFunction):Promise<void> => {
        let token:string | undefined;

        const authHeader = req.headers.authorization;
        if(authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        } else if(req.cookies.accessToken){
            token = req.cookies.accessToken;
        };

        if(!token) {
            throw ApiError.unauthorized("Access token required");
        }

        const decoded = verifyAccessToken(token);
        
        // Ensure decoded token has required fields
        if (!decoded || !decoded.id) {
            throw ApiError.unauthorized("Invalid token payload");
        }
        
        (req as any).user = decoded;

        next();
    }
);

export const authorize = (...allowedRoles: UserRole[]) => {
    return asyncHandler(
      async (req: Request, _res: Response, next: NextFunction):Promise<void> => {
        if(!(req as any).user) {
            throw ApiError.unauthorized("Authentication required");
        }

        if(!allowedRoles.includes((req as any).user.role)) {
            throw ApiError.forbidden(
                `Access denied. Allowed roles: ${allowedRoles.join(', ')}`
            );
        };
        next();
    });
};

export const verifyResourceOwnership = (paramsField = "id") => { 
    return asyncHandler(
        async (req: Request, _res: Response, next: NextFunction):Promise<void> => {
            if(!(req as any).user) {
                throw ApiError.unauthorized("Authentication required");
            }

            const resourceId = req.params[paramsField];
            const isOwner = (req as any).user.id === resourceId;
            const isAdmin = (req as any).user.role === "admin";

            if(!isOwner && !isAdmin) {
                throw ApiError.forbidden("Access denied");
            };
            next();
        }   
    );
};