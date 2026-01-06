import { ApiError } from "@/utils/ApiError";
import { Request, Response, NextFunction } from "express";
import { z, ZodError } from 'zod';


export const validate = (schema: z.ZodObject<any>) => {
    return async (
        req: Request,
        _res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const validatedData = await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
                cookies: req.cookies,
            });
    
            // Safely assign validated data back to request
            if(validatedData.body) {
                req.body = validatedData.body;
            }
    
            if(validatedData.query) {
                // Use Object.assign for read-only properties
                // as express req.params and query are not plain objects but zod expect plain mutable objects for validaton, so we need to use
                // object.assign to allow safe mutation.
                Object.assign(req.query, validatedData.query);
            }
    
            if(validatedData.params) {
                Object.assign(req.params, validatedData.params);
            }

            if(validatedData.cookies) {
                req.cookies = validatedData.cookies as any;
            }
            
            next();
        } catch (err) {
            if(err instanceof ZodError) {
                console.log(`\n🔴 Validation Error at: ${req.method} ${req.path}`);
                console.log("Request Body:", req.body);
                console.log("Request Query:", req.query);
                console.log("Request Cookies:", req.cookies ? Object.keys(req.cookies) : 'none');
                console.log("Validation Issues:", err.issues);
                const errors = err.issues.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                }));
                console.log("Formatted Errors:", errors);
                next(ApiError.badRequest("Validation failed", errors))
            } else {
                next(err);
            }
        }
    }
}