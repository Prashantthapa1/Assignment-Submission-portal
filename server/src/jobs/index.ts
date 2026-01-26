import { tokenRepository } from '@/repositories/token.repository';
import cron from 'node-cron';
import { autoCloseAssignmentsJob } from './auto-close-assignments.job';
// import { startEmailWorker } from './queues/email.queue';

export const initJobs = () => {
    console.log("Initializing background jobs...");

    // Start the email worker
    // startEmailWorker();

    // min, hour, day of month, month, day of week
    cron.schedule('0 0 * * *', () => {
        autoCloseAssignmentsJob();
    });

    cron.schedule('0 0 * * *', async () => {
        console.log('Running job: Cleanup expired tokens...');
        const count = await tokenRepository.deleteExpired();
        console.log(`Deleted ${count} expired tokens`);
    });
    console.log("Background jobs scheduled");
};