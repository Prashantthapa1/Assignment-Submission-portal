import { authRepository } from "@/repositories/authRepository";
import { AuthResponse, LoginUserDTO, RefreshTokenPayload, RegisterUserDTO, TokenPayload, Tokens, UpdatePasswordDTO } from "@/types/auth.types";
import { UserWithoutPassword } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { generateTokens, verifyRefreshToken } from "@/utils/jwt.utils";
import { comparePassword, hashPassword } from "@/utils/password.utils";
import { tokenRepository } from "@/repositories/token.repository";
// import { emailQueue } from "@/jobs/queues/email.queue";

class AuthService {
    async register (userData: RegisterUserDTO):Promise<AuthResponse> {
        const existingUser = await authRepository.findByEmail(userData.email);
        if(existingUser) {
            throw ApiError.conflict("User already exists");
        }

        const user = await authRepository.create({
            email: userData.email,
            name: userData.name,
            password: userData.password,
            // is_verified: true, // Auto-verify
        });

        /* Commented out email verification for now
        // Generate verification token and send email
        const tokenData = await tokenRepository.create({
            user_id: user.id,
            type: 'email_verification'
        });

        await emailQueue.add('verify_email', {
            type: 'verify_email',
            to: user.email,
            name: user.name,
            payload: { token: tokenData.token }
        });
        */

        const tokens = this.generateUserTokens( user.id, user.email, user.role );
        return { user, tokens }
    };

    async forgotPassword(email: string): Promise<void> {
        const user = await authRepository.findByEmail(email);
        if(!user) return; // Silent return for security

        const tokenData = await tokenRepository.create({
            user_id: user.id,
            type: 'password_reset'
        });

        // await emailQueue.add('reset_password', {
        //     type: 'reset_password',
        //     to: user.email,
        //     name: user.name,
        //     payload: { token: tokenData.token }
        // });
    }

    async verifyEmail(token: string): Promise<void> {
        const tokenRecord = await tokenRepository.verifyAndConsume(token, 'email_verification');
        if(!tokenRecord) {
            throw ApiError.badRequest("Invalid or expired verification token");
        }
        await authRepository.verifyUser(tokenRecord.user_id);
    }

    async resetPassword(token: string, newPassword: string): Promise<void> {
        const tokenRecord = await tokenRepository.verifyAndConsume(token, 'password_reset');
        if(!tokenRecord) {
            throw ApiError.badRequest("Invalid or expired reset token");
        }
        await authRepository.updatePassword(tokenRecord.user_id, newPassword);
    }

    async login(loginData: LoginUserDTO): Promise<AuthResponse> {
        const user = await authRepository.findByEmail(loginData.email);
        if(!user) {
            throw ApiError.notFound("User not found");
        }

        const checkPassword = await comparePassword(loginData.password, user.password);
        if(!checkPassword){
            throw ApiError.badRequest("Invalid Credentials");
        }

        // if(!user.is_verified) {
        //     throw ApiError.badRequest("Please verify your email before logging in.");
        // }
        
        const { password, ...userWithoutPassword } = user;

        const tokens = this.generateUserTokens(user.id, user.email, user.role );
        return { user: userWithoutPassword, tokens };
    };

    async refreshToken(refreshToken: string): Promise<Tokens> {
        const decoded = verifyRefreshToken(refreshToken);

        const user = await authRepository.findByIdWithoutPassword(decoded.id);
        if(!user) {
            throw ApiError.unauthorized("Authentication required");
        }

        return this.generateUserTokens(user.id, user.email, user.role);
    };

    async changePassword(id: string, data: UpdatePasswordDTO): Promise<void> {

        const user = await authRepository.findById(id);
        if(!user) {
            throw ApiError.notFound("User not found");
        }

        const isPasswordValid = await comparePassword(data.currentPassword, user.password);
        if(!isPasswordValid) {
            throw ApiError.badRequest("Current password is incorrect");
        }

        const updated = await authRepository.updatePassword(id, data.newPassword);
        if(!updated) {
            throw ApiError.internal("Failed to update password");
        }
    }

    async getCurrentUser(id: string): Promise<UserWithoutPassword> {
        const user = await authRepository.findByIdWithoutPassword(id);
        if(!user) {
            throw ApiError.notFound("User not found");
        }
        
        return user;
    }

    private generateUserTokens(
        userId: string,
        email: string,
        role: string
    ): Tokens {
        const accessPayload:TokenPayload = {
            id: userId,
            email: email,
            role: role as TokenPayload['role']
        };

        const refreshPayload:RefreshTokenPayload = { id: userId };

        return generateTokens(accessPayload, refreshPayload);
    };
};

export const authService = new AuthService();