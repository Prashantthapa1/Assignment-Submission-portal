
import { db } from "../src/config/db.config";

async function addGradesPublishedColumn() {
    console.log("Checking for 'grades_published' column in 'assignments' table...");

    try {
        // Test connection first
        const isConnected = await db.testConnection();
        if (!isConnected) {
            console.error("Database connection failed. Check your .env credentials.");
            process.exit(1);
        }

        // Check if column exists
        const [columns] = await db.query<any[]>(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'assignments' 
            AND COLUMN_NAME = 'grades_published';
        `);

        if (columns.length === 0) {
            console.log("Column 'grades_published' missing. Adding it...");
            await db.query(`
                ALTER TABLE assignments 
                ADD COLUMN grades_published BOOLEAN DEFAULT FALSE
            `);
            console.log("Successfully added 'grades_published' column.");
        } else {
            console.log("Column 'grades_published' already exists.");
        }
    } catch (error) {
        console.error("Error updating database:", error);
    } finally {
        await db.close(); // Ensure connection closes
        process.exit();
    }
}

addGradesPublishedColumn();
