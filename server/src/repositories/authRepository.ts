import { db } from "@/config/db.config";
import { BaseRepository } from "@/repositories/BaseRepository";
import {  } from "@/types/auth.types";
import { PaginatedResult } from "@/types/common.types";
import { CreateUserDTO, UpdateUserDTO, User, UserFilters, UserWithoutPassword } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { hashPassword } from "@/utils/password.utils";
import { generateUUID } from "@/utils/uuid.utils";
import { RowDataPacket } from "mysql2";

class AuthRepository extends BaseRepository<User> {
    constructor() {
        super('users');
    };

    async create(data: CreateUserDTO):Promise<UserWithoutPassword> {
        const id = generateUUID();
        const passwordHashed = await hashPassword(data.password);

        const sql = `
                INSERT INTO users (id, name, email, password, role, is_verified, created_at)
                VALUES (?, ?, ?, ?, ?, TRUE, CURRENT_TIMESTAMP )
        `;

        await db.execute(sql, [
            id, data.name, data.email,  passwordHashed, data.role || 'student'
        ]);

        const user = await this.findById(id) as User;
        return this.excludePassword(user);
    }

    async findByIdWithoutPassword(id: string): Promise<UserWithoutPassword | null> {
        const user = await this.findById(id);
        return user ? this.excludePassword(user as User) : null;
    }

    async findByEmail(email: string): Promise<User | null> {
        const sql = 'SELECT * FROM users WHERE email=?';
        const rows = await db.query<(User & RowDataPacket)[]>(sql, [email]);
        return rows[0] || null;
    };

    async findAllStudents(): Promise<User[]> {
        const sql = `SELECT * FROM ${this.tableName} WHERE role='student'`;
        const rows = await db.query<(User & RowDataPacket)[]>(sql);
        return rows;
    }

    async updateUser(id: string, data: UpdateUserDTO): Promise<UserWithoutPassword | null> {
        let fields: string[] = [];
        let values: unknown[] = [];

        if(data.name !== undefined) {
            fields.push(' name=?');
            values.push(data.name);
        };
        if(data.email !== undefined) {
            fields.push(' email=?');
            values.push(data.email); 
        };
        if(data.role !== undefined) {
            fields.push(' role=? ');
            values.push(data.role);
        };

        if(fields.length === 0) {
            throw ApiError.badRequest("At least one field is required");
        }

        const sql = `UPDATE users SET ${fields.join(', ')} WHERE id=?`;

        await db.execute(sql, [...values, id]);
        return this.findByIdWithoutPassword(id);
    }

    async updatePassword(id:string, newPassword: string): Promise<boolean> {
        const hashedPassword = await hashPassword(newPassword); 
        const sql = 'UPDATE users SET password=? WHERE id=?';
        const result = await db.execute(sql, [hashedPassword, id]);
        return result.affectedRows > 0;
    }

    async verifyUser(id: string): Promise<boolean> {
        const sql = `
         UPDATE users
           SET is_verified = TRUE, email_verified_at = CURRENT_TIMESTAMP 
           WHERE id=?`;
        const result = await db.execute(sql, [id]);
        return result.affectedRows > 0;
    }

    async findAllPaginated(userFilter: UserFilters):Promise<PaginatedResult<UserWithoutPassword>> {
        const { role, search, page=1, limit=10, sortBy='created_at', sortOrder='DESC' } = userFilter;

        const conditions: string[] = [];
        const params: unknown[] = [];

        if(role) {
            conditions.push("role=?");
            params.push(role);
        };

        if(search) {
            conditions.push('(name LIKE ? OR email LIKE ?)');
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern);
        };

        const whereClause = conditions.length > 0 
                ? ` WHERE ${conditions.join(' AND ')}` 
                : '';
        
        const total = await this.count(whereClause, params);
        
        // Ensure page and limit are numbers
        const pageNum = Number(page);
        const limitNum = Number(limit);
        const offset = (pageNum - 1) * limitNum;
        const totalPages = Math.ceil(total/limitNum);

        // Validate sort column to prevent SQL injection
        const validSortColumns = ['name', 'email', 'created_at'];
        const sortColumn = validSortColumns.includes(sortBy as string) ? sortBy : 'created_at';
        const sortDirection = sortOrder === 'ASC' ? 'ASC' : 'DESC';

        const sql = `
            SELECT id, name, email, role, created_at, modified_at
            FROM users
            ${whereClause}
            ORDER BY ${sortColumn} ${sortDirection}
            LIMIT ? OFFSET ?
        `;

        const rows = await db.query<(UserWithoutPassword & RowDataPacket)[]>(
            sql,
            [...params, limitNum, offset]
        );

        return {
            data: rows,
            pagination: {
                total: total,
                limit: limitNum,
                page: pageNum,
                totalPages: totalPages,
                hasNext: pageNum < totalPages,
                hasPrev: pageNum > 1
            },
        };
    };

    async emailExists(email: string, excludedId?: string): Promise<boolean> {
        let sql = 'SELECT 1 FROM users WHERE email=?';
        const params: unknown[] = [email];

        if(excludedId){
            sql += ' AND id != ?';
            params.push(excludedId);
        }

        const result = await db.execute(sql, params);
        return result.affectedRows > 0;
    }

    private excludePassword(user:User): UserWithoutPassword {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    };

};

export const authRepository = new AuthRepository();