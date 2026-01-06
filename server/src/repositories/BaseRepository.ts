import { db } from "@/config/db.config";
import { RowDataPacket } from "mysql2";

export abstract class BaseRepository<T> {
    protected tableName: string;

    constructor (tableName: string) {
        this.tableName = tableName;
    };

    async findById(id: string): Promise<T | null> {
        const sql = `SELECT * FROM ${this.tableName} WHERE id=?`;
        const rows = await db.query<(T & RowDataPacket)[]>(sql, [id]);
        return rows[0] || null;
    };

    async findAll(): Promise<T[]> {
        const sql = `SELECT * FROM ${this.tableName}`;
        const rows = await db.query<(T[] & RowDataPacket[])>(sql);
        return rows;
    };

    async exists(id: string): Promise<boolean> {
        const sql = `SELECT * FROM ${this.tableName} WHERE id=?`;
        const rows = await db.query(sql, [id]);
        return rows.length > 0;
    };

    async count(whereClause = '', values: unknown[] = []): Promise<number> {
        const sql = `SELECT COUNT(*) as count FROM ${this.tableName} ${whereClause}`;
        const rows = await db.query<({count: number} & RowDataPacket)[]>(sql, values);
        return rows[0]?.count || 0;
    };

    async delete(id: string): Promise<boolean> {
        const sql = `DELETE FROM ${this.tableName} WHERE id=?`;
        const rows = await db.execute(sql, [id]);
        return rows.affectedRows > 0;
    };
}