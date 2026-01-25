import app from "./app";
import { db } from "./config/db.config";
import { env } from "./config/env.config";
import { initJobs } from "./jobs";

const PORT = parseInt(env.PORT, 10);

const startServer = async (): Promise<void> => {
    try{
        await db.testConnection();

        initJobs();

        app.listen(PORT, () => {
            console.log(`
                ╔════════════════════════════════════════════╗
                ║                                            ║
                ║   🚀 Server is running!                    ║
                ║                                            ║
                ║   - Local:   http://localhost:${PORT}      ║
                ║   - Mode:    ${env.NODE_ENV.padEnd(24)}    ║
                ║                                            ║
                ╚════════════════════════════════════════════╝
                `);
        })
    } catch (err) {
        console.error("❌ Failed to connect to database: ", err);
        process.exit(1);
    };
};


startServer();