
import crypto from 'crypto';
import { BaseRepository } from './BaseRepository';
import { CreateTokenDTO, Token, TokenType } from '@/types/token.types';
import { generateUUID } from '@/utils/uuid.utils';
import { db } from '@/config/db.config';
import { RowDataPacket } from 'mysql2';

export class TokenRepository extends BaseRepository<Token> {
    constructor() {
        super('tokens');
    }

    private generateSecureToken(): string {
        return crypto.randomBytes(32).toString('hex');
    }

    private hashToken(token: string): string {
        return crypto.createHash('sha256').update(token).digest('hex');
    }

    async create(data: CreateTokenDTO): Promise<{ token: string; hashedToken: string }> {
        const id = generateUUID();
        const token = this.generateSecureToken();
        const hashedToken = this.hashToken(token);

        const expires_in_minutes = data.expires_in_minutes || 
            (data.type === 'email_verification' ? 1440 : 60);

        const expires_at = new Date(Date.now() + expires_in_minutes * 60 * 1000);

        const sql = `
            INSERT INTO tokens (id, user_id, token, type, expires_at)
            VALUES(?,?,?,?,?)
        `;

        await db.execute(sql, [
            id,
            data.user_id,
            hashedToken,
            data.type,
            expires_at
        ]);
        return { token, hashedToken };
    };

    async findByToken(token: string, type: TokenType): Promise<Token | null> {
        const hashedToken = this.hashToken(token);

        const sql = `
            SELECT * FROM tokens
            WHERE token =?
                AND type=?
                AND expires_at > NOW()
                AND used_at IS NULL
        `;

        const rows = await db.query<(Token & RowDataPacket)[]>(sql, [hashedToken, type]);
        return rows[0] || null;
    };

    async markAsUsed(id: string): Promise<boolean> {
        const sql = 'UPDATE tokens SET used_at = NOW() WHERE id=?';
        const result = await db.execute(sql, [id]);
        return result.affectedRows > 0;
    };

    async InvalidateAllByUserIdAndType(user_id: string, type: TokenType): Promise<void> {
        const sql = `
            UPDATE tokens
            SET used_at = NOW()
            WHERE user_id =?
            AND type = ?
            AND used_at IS NULL
        `;
        await db.execute(sql, [user_id, type]);
    }

    async deleteExpired(): Promise<number> {
        const sql = 'DELETE FROM tokens WHERE expires_at < NOW()';
        const result = await db.execute(sql);
        return result.affectedRows;
    };

    async verifyAndConsume(token: string, type: TokenType): Promise<Token | null> {
        const tokenRecord = await this.findByToken(token, type);

        if(!tokenRecord) {
            return null;
        }

        await this.markAsUsed(tokenRecord.id);
        return tokenRecord;
    };
}

export const tokenRepository = new TokenRepository();