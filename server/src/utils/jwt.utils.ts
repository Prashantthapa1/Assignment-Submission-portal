import jwt, { JwtPayload } from 'jsonwebtoken';
import { RefreshTokenPayload, TokenPayload, Tokens } from "@/types/auth.types";
import { env } from '@/config/env.config';
import { ApiError } from './ApiError';


export const generateAccessToken = (payload: TokenPayload): string => {
    return jwt.sign(
        payload as TokenPayload,
        env.JWT_SECRET as string,
        {
            expiresIn: '15m',
            // token will be signed and verified using the HMAC SHA-256 algorith and a shared secret key
            algorithm: 'HS256',
        }
    );
};

export const generateRefreshToken = (payload: RefreshTokenPayload): string => {
    return jwt.sign(
        payload as TokenPayload,
        env.JWT_REFRESH_SECRET as string as string,
        {
            expiresIn:'7d',
            algorithm: 'HS256',
        }
    );
};

export const generateTokens = (
    accessPayload: TokenPayload,
    refreshTokenPayload: RefreshTokenPayload
):Tokens => {
    return {
        accessToken: generateAccessToken(accessPayload),
        refreshToken: generateRefreshToken(refreshTokenPayload)
    }
};

export const verifyAccessToken = (token: string): TokenPayload => {
    try {
        const decoded = jwt.verify(token, env.JWT_SECRET as string) as TokenPayload & JwtPayload;

        return {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role
        };
    } catch (err) {
        if(err instanceof jwt.TokenExpiredError) {
            throw ApiError.unauthorized("Token expired");
        } else if (err instanceof jwt.JsonWebTokenError) {
            throw ApiError.unauthorized("Invalid token");
        } else {
            throw ApiError.unauthorized("Failed to validate token.")
        }
    }
}

export const verifyRefreshToken = (refreshToken: string): RefreshTokenPayload => {
    try {
        const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET as string) as RefreshTokenPayload & JwtPayload;

        return {
            id: decoded.id,
            tokenVersion: decoded.tokenVersion
        };
    } catch (err) {
        if(err instanceof jwt.TokenExpiredError) {
            throw ApiError.unauthorized("Refresh token expired");
        } else if (err instanceof jwt.JsonWebTokenError) {
            throw ApiError.unauthorized("Invalid refresh token");
        } else {
            throw ApiError.unauthorized("Failed to validate refresh token.")
        }
    }
};

export const decoded = (token: string): JwtPayload | null => {
    return jwt.decode(token) as JwtPayload | null;
}