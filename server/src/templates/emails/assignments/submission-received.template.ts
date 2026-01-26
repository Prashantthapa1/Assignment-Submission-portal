
// import { baseTemplate } from "../base.Template";

// export const submissionReceivedTemplate = (name: string, data: {
//     assignmentTitle: string,
//     attemptNumber: number,
//     submittedAt: string
// }) => {
//     const html = baseTemplate(`
//     <h2 style="margin:0 0 10px;">Submission Received</h2>
//     <p>Hi ${name},</p>
//     <p>We have received your submission for <strong>${data.assignmentTitle}</strong>.</p>
//     <div style="background:#f3f4f6;padding:15px;border-radius:8px;margin:15px 0;">
//         <p style="margin:5px 0;"><strong>Attempt:</strong> #${data.attemptNumber}</p>
//         <p style="margin:5px 0;"><strong>Date:</strong> ${new Date(data.submittedAt).toLocaleString()}</p>
//     </div>
//     <p>You can view your submission status on the portal.</p>
//   `);

//   const text = `Hi ${name}\nSubmission received for ${data.assignmentTitle}\nAttempt: #${data.attemptNumber}\nDate: ${data.submittedAt}`;
//   return { subject: `Submission Received: ${data.assignmentTitle}`, html, text };
// };
