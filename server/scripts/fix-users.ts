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
        // const [result] = await connection.query(`
        //     UPDATE users 
        //     SET is_verified = 1, email_verified_at = NOW() 
        //     WHERE is_verified = 0
        // `);
        // await connection.execute(`DELETE FROM users WHERE id='e39f2261-dab0-4a29-b8f0-8e0e23489808'`);
        // console.log("delet")
        // console.log(`   ✅ Updated ${(result as any).changedRows} users to Verified status.`);

        // 2. Show all users
        console.log('\n👥 Current Users List:');
        // const [rows] = await connection.query('SELECT id, name, email, role, is_verified, email_verified_at FROM users');
        // console.table(rows);
        await connection.query(`ALTER TABLE assignments ADD COLUMN grades_published BOOLEAN DEFAULT FALSE`);
        const [assignmenttable] = await connection.query('SELECT title, due_date, status, grace_period_days, grades_published FROM assignments');
        console.table(assignmenttable);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

fixUsers();
