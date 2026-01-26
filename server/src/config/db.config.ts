import mysql, { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { env } from './env.config';


class Database {
    private pool: Pool;
    private static instance: Database;

    constructor() {
        this.pool = mysql.createPool({
            host: env.DB_HOST,
            port: parseInt(env.DB_PORT),
            database: env.DB_NAME,
            user: env.DB_USER,
            password: env.DB_PASS,
            // make sure the request wait in queue if all the connections are in use. 
            waitForConnections: true,
            // Keeps TCP connection to the database open, reducing the overhead of reconnecting for each query
            enableKeepAlive: true,
            // make sure that unlimited requests can be queud. Prevenets error when many requests come at once.
            queueLimit: 0,
            // max no. of connection in the pool at any time, Controls resource usage prevent overloading of db.
            connectionLimit: 10,
            ssl: env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
        });
    };

    public static getInstance(): Database {
        if(!Database.instance) {
            Database.instance = new Database();
        } 
        return Database.instance;
    };

    public getPool(): Pool {
        return this.pool;
    };

    public async getConnection(): Promise<PoolConnection> {
        return this.pool.getConnection();
    };

    public async query<T extends RowDataPacket[]>(
        sql: string,
        params?: unknown[]
    ): Promise<T> {
        const [rows] = await this.pool.query<T>(sql, params);
        return rows;
    };

    public async execute(
        sql: string,
        params?: unknown[]
    ): Promise<ResultSetHeader> {
        const [result] = await this.pool.execute<ResultSetHeader>(sql, params);
        return result;
    }

    public async testConnection(): Promise<boolean> {
        try {
            await this.pool.query("SELECT 1");
            console.log("Database connected successfully");
            return true;
        } catch (err) {
            console.error("Database connection failed", err);
            console.error("Connection Details:", {
                host: env.DB_HOST,
                port: env.DB_PORT,
                user: env.DB_USER,
                database: env.DB_NAME,
                ssl: env.DB_SSL
            });
            return false;
        };
    };

    public async close(): Promise<void> {
        await this.pool.end();
        console.log("Database pool closed");
    };

};

export const db = Database.getInstance();