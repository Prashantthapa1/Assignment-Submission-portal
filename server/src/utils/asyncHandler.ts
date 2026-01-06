import { Request, Response, NextFunction, RequestHandler } from "express"

type AsyncRequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction
 ) => Promise<Response | void>;

export const asyncHandler = (fn: AsyncRequestHandler):RequestHandler => {
    return (req: Request, res: Response, next: NextFunction):void => {
        // PRomise.resolve make sure that the functioin passed should be always tereated as 
        // a Promise.
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};