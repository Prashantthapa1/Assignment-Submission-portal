import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const DB_CONFIG = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
};

async function fixUsers() {
    console.log('🔌 Connecting to database...');
    let connection;
    try {
        connection = await mysql.createConnection(DB_CONFIG);
        console.log('✅ Connected!');

        // 1. Update all users to be verified
        console.log('\n🔄 Verifying all pending users...');
        // const [emailVerifiedAt] = await connection.execute(`
        //             ALTER TABLE users
        //             ADD COLUMN email_verified_at DATETIME NULL;
        //     `);
        // console.log(`added column${(emailVerifiedAt as any)}`);
        // await connection.execute(`
        //     INSERT IGNORE INTO users (id, name, email, password, role, is_verified) VALUES 
        //     ('111', 'Admin', 'prashant@gmail.com', '$2b$12$UjSXWwaeg5mMk35uTwlllO57zSD8weWhyfEvfjS666MsB.eTwa48K', 'admin', TRUE);
        //     `);
        const [result] = await connection.query(`
            UPDATE users 
            SET is_verified = 1, email_verified_at = NOW() 
            WHERE is_verified = 0
        `);
        console.log(`   ✅ Updated ${(result as any).changedRows} users to Verified status.`);

        // 2. Show all users
        console.log('\n👥 Current Users List:');
        const [rows] = await connection.query('SELECT id, name, email, role, is_verified, email_verified_at FROM users');
        console.table(rows);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

fixUsers();
