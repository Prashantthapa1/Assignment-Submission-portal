import { db } from "@/config/db.config";

export const autoCloseAssignmentsJob = async(): Promise<void> => {
    console.log('Running JOb: Auto close assignments...');

    const sql = `
        UPDATE assignments 
        SET status = 'closed'
        WHERE status = 'published'
        AND NOW() > DATE_ADD(due_date, INTERVAL grace_period_days DAY)
    `;

    try {
        const result = await db.execute(sql);

        const affectedRows = result.affectedRows;

        if(affectedRows > 0) {
            console.log(`Auto closed ${affectedRows} expired assignments`);
        } else {
            console.log("No assignments to close");
        }
    } catch (err) {
        console.error('Auto close job failed', err);
    }
};