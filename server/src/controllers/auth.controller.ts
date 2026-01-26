import { env, isProduction } from "@/config/env.config";
import { authService } from "@/services/auth.service";
import { UpdatePasswordDTO } from "@/types/auth.types";
import { ApiResponse } from "@/utils/ApiResponse";
import { asyncHandler } from "@/utils/asyncHandler";
import { loginInput, registerInput } from "@/validators/auth.validation";
import { Request, Response } from "express";

const USE_SECURE_COOKIE = env.COOKIE_SECURE === 'true';

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: USE_SECURE_COOKIE,
    sameSite: isProduction ? 'none' : 'lax', // Use 'none' for cross-domain (Render backend -> Vercel frontend)
    maxAge: 7 * 24 * 60 * 60 * 1000 
} as const;

const ACCESS_COOKIE_OPTIONS ={
    ...COOKIE_OPTIONS,
    maxAge: 15 * 60 * 60 * 1000
};

class AuthController {
    register = asyncHandler(async (req:Request, res: Response): Promise<void> => {
        const data: registerInput = req.body;

        const result = await authService.register(data);

        res.cookie('accessToken', result.tokens.accessToken, ACCESS_COOKIE_OPTIONS);
        res.cookie('refreshToken', result.tokens.refreshToken, COOKIE_OPTIONS);

        res.status(201).json(
            ApiResponse.created({
                user: result.user,
                tokens: result.tokens
            }, "Registration successful")
        );
    });

    login = asyncHandler( async(req: Request, res: Response):Promise<void> => {
        const loginData: loginInput = req.body;

        const result = await authService.login(loginData);

        res.cookie('accessToken', result.tokens.accessToken, ACCESS_COOKIE_OPTIONS);
        res.cookie('refreshToken', result.tokens.refreshToken, COOKIE_OPTIONS);

        res.status(200).json(
            ApiResponse.success({
                    user: result.user,
                    tokens: result.tokens
                }, "Login successful")
        );
    });

    logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');

        res.status(200).json(
            ApiResponse.success(null, "Logout successful"),
        );
    });

    getMe = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        // Trust the auth middleware - user is guaranteed to exist and have id
        const id = (req as any).user.id;

        const user = await authService.getCurrentUser(id);

        res.status(200).json(
            ApiResponse.success({ user }, "Profile retrieved successfully"));
    });

    // verifyEmail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    //     const { token } = req.body;
        
    //     if (!token) {
    //         throw new Error("Token is required");
    //     }

    //     await authService.verifyEmail(token);

    //     res.status(200).json(
    //         ApiResponse.success(null, "Email verified successfully")
    //     );
    // });

    // forgotPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    //     const { email } = req.body;
    //     await authService.forgotPassword(email);
    //     res.status(200).json(
    //         ApiResponse.success(null, "If an account exists, a password reset link has been sent")
    //     );
    // });

    // resetPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    //     const { token, newPassword } = req.body;
    //     await authService.resetPassword(token, newPassword);
    //     res.status(200).json(
    //         ApiResponse.success(null, "Password reset successfully")
    //     );
    // });

    refreshToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const cookies = req.cookies || {};
        const body = req.body || {};
        const refreshToken = cookies.refreshToken || body.refreshToken;

        if(!refreshToken) {
            res.status(401).json({
                success: false,
                message: "Authentication failed"
             });
            return;
        };

        const tokens = await authService.refreshToken(refreshToken);

        res.cookie('accessToken', tokens.accessToken, ACCESS_COOKIE_OPTIONS);
        res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

        res.status(200).json(
            ApiResponse.success(
                { tokens }, 
                "Token refreshed successfully"
            ),
        );
    });

    changeUserPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const data:UpdatePasswordDTO = req.body;

        await authService.changePassword(id, data);
        res.status(200).json(
            ApiResponse.success(null, "Password updated successfully"),
        );
    });
};
export const authController = new AuthController();