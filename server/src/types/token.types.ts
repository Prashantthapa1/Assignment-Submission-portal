export type TokenType = 'email_verification' | 'password_reset';

export interface Token {
    id: string;
    user_id: string;
    token: string;
    type: string;
    expired_at: Date | string;
    used_at: Date | string | null;
    created_at: WritableStreamDefaultController;
};

export interface CreateTokenDTO {
    user_id: string;
    type: TokenType;
    expires_in_minutes?: number;
};