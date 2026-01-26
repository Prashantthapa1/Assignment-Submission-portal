
// import redisClient from "@/config/redis.config";
// import { emailSerice } from "@/services/email.service";
// import { Queue, Worker } from "bullmq";

// export const emailQueue = new Queue('email-queue', {
//     connection: redisClient,
//     defaultJobOptions: {
//         removeOnComplete: true,
//         removeOnFail: false, // Keep failed jobs so we can debug
//         attempts: 3,
//         backoff: {
//             type: 'exponential',
//             delay: 1000,
//         },
//     },
// });

// export const startEmailWorker = () => {
//     const worker = new Worker(
//         'email-queue', 
//         async (job) => {
//             const { type, to, name, payload } = job.data;

//             switch(type) {
//                 case 'assignment_published':
//                     await emailSerice.sendAssignmentPublished(to, name, payload);
//                     break;
//                 case 'grades_published':
//                     await emailSerice.sendGradesPublished(to, name, payload)
//                     break;
//                 case 'submission_received':
//                     await emailSerice.sendSubmissionReceived(to, name, payload);
//                     break;
//                 // case 'verify_email':
//                 //     await emailSerice.verifyEmail(to, name, payload.token);
//                 //     break;
//                 case 'reset_password':
//                     await emailSerice.sendResetPassword(to, name, payload.token);
//                     break;
//                 default:
//                     throw new Error(`Unknown email job type: ${type}`);
//             }
//         },
//         { 
//             connection: redisClient, 
//             concurrency: 5  // number of jobs to process simaltaneously
//         }
//     );

//     worker.on('completed', (job) => console.log(`Email job completed: ${job.id}`));
//     worker.on('failed', (job, err) => console.log(`Email job failed: ${job?.id}`, err));
//     worker.on('error', (err) => console.error('Email worker error:', err));
    
//     return worker;
// }