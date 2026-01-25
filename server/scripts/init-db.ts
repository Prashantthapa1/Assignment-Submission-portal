
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const DB_CONFIG = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    multipleStatements: true // Required to run SQL files
};

async function initDatabase() {
    console.log('🔌 Connecting to database...');
    console.log(`   Host: ${DB_CONFIG.host}`);
    console.log(`   User: ${DB_CONFIG.user}`);
    console.log(`   DB:   ${DB_CONFIG.database}`);
    console.log(`   SSL:  ${DB_CONFIG.ssl ? 'Enabled' : 'Disabled'}`);

    let connection;

    try {
        connection = await mysql.createConnection(DB_CONFIG);
        console.log('✅ Connected successfully!');

        const sqlDir = path.join(__dirname, '../database');
        const files = fs.readdirSync(sqlDir).sort(); // Sort to ensure 01, 02 order

        for (const file of files) {
            if (file.endsWith('.sql')) {
                console.log(`\n📄 Executing ${file}...`);
                const filePath = path.join(sqlDir, file);
                const sql = fs.readFileSync(filePath, 'utf8');
                
                // Split by semicolon vs running whole file depends on drivers, 
                // but multipleStatements: true handles the whole file usually.
                await connection.query(sql);
                console.log(`   Reflected changes from ${file}`);
            }
        }

        console.log('\n🎉 Database initialization completed successfully!');

    } catch (error) {
        console.error('\n❌ Error initializing database:', error);
    } finally {
        if (connection) await connection.end();
    }
}

initDatabase();
