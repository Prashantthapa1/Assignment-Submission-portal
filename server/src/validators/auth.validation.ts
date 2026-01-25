import { z } from 'zod';

export const passwordSchema = z
    .string()
    .min(6, 'Password must be atleast 6 characters')
    .max(100, 'password should not cross 100 characters')
    .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/,
        'Password must contain uppercase, lowercase, number, and special character'
    );

export const registerSchema = z.object({
    body: z.object({
        email: z
            .string()
            .email("Invalid email format")
            .max(255, "Email should not be more than 255 characters")
            .transform((email) => email.toLowerCase().trim()),
        name: z
            .string()
            .min(2, "Name must have atleast 2 characters")
            .max(255, "Name must be lesser than 255 characters")
            .trim(),
        password: passwordSchema,
        confirmPassword: z.string().min(1, "Confirm password is required"),
    }).refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"]
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: z
            .string()
            .email("Invalid email format")
            .transform((email) => email.toLowerCase().trim()),
        password: z.string().min(1, "Password is required"),
    }),
});

export const changeCurrentPassword = z.object({
    body: z.object({
        currentPassword: z.string().min(1, "Current Password is required"),
        newPassword: passwordSchema,
        confirmPassword: z.string().min(1, "Confirm password is required")
    }).refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not matach",
        path: ["confirmPassword"],
    }).refine((data) => data.newPassword !== data.currentPassword, {
        message: "New password must be different from old password",
        path: ["newPassword"],
    }),
});

export const refreshTokenSchema = z.object({
    cookies: z.object({
        refreshToken: z.string().optional()
    }).optional(),
    body: z.object({
        refreshToken: z.string().optional()
    }).optional(),
}).refine(
    (data) => {
        const hasRefreshToken = 
            data.cookies?.refreshToken || 
            data.body?.refreshToken;
        return !!hasRefreshToken;
    },
    {
        message: "Refresh token is required in either cookies or request body",
        path: ["refreshToken"],
    }
);

export const verifyEmailSchema = z.object({
    body: z.object({
        token: z.string().min(1, "Token is required")
    })
});

export const forgotPasswordSchema = z.object({
    body: z.object({
        email: z.string().email("Invalid email format")
            .transform((email) => email.toLowerCase().trim()),
    })
});

export const resetPasswordSchema = z.object({
    body: z.object({
        token: z.string().min(1, "Token is required"),
        newPassword: passwordSchema,
        confirmPassword: z.string().min(1, "Confirm password is required")
    }).refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"]
    })
});

export type registerInput = z.infer<typeof registerSchema>['body'];
export type loginInput = z.infer<typeof loginSchema>['body'];
export type updatePasswordSchema = z.infer<typeof changeCurrentPassword>['body'];