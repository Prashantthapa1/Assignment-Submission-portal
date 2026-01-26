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

async function cleanup() {
    console.log('🔌 Connecting to database...');
    let connection;
    try {
        connection = await mysql.createConnection(DB_CONFIG);
        console.log('✅ Connected!');

        // List Users
        const [users] = await connection.query('SELECT id, name, email, is_verified FROM users');
        console.table(users);

        // Uncomment the lines below to delete specific users if needed
        // const emailToDelete = 'email_to_delete@example.com';
        // await connection.query('DELETE FROM users WHERE email = ?', [emailToDelete]);
        // console.log(`Deleted user: ${emailToDelete}`);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

cleanup();
