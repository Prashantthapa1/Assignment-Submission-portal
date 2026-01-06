import { UserRole, UserWithoutPassword } from "./user.types";

export interface RegisterUserDTO {
    name: string;
    email: string;
    password: string;
};

export interface LoginUserDTO {
    email: string;
    password: string;   
};

export interface UpdatePasswordDTO {
    currentPassword: string;
    newPassword: string;
};

// JWT TOKENS
export interface TokenPayload {
    id: string;
    email: string;
    role: UserRole;
};

export interface RefreshTokenPayload {
    id: string;
    tokenVersion?: number;
};

export interface Tokens {
    accessToken: string;
    refreshToken: string;
};

// AUTH RESPONSE
export interface AuthResponse {
    user: UserWithoutPassword;
    tokens: Tokens
};