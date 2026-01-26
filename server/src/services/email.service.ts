// // import emailConfig from "@/config/email.config";
// import { assignmentPublishTemplate } from "@/templates/emails/assignments/assignment-published.template";
// import { submissionReceivedTemplate } from "@/templates/emails/assignments/submission-received.template";
// import { resetPasswordTemplate } from "@/templates/emails/auth/reset-password.template";
// import { verifyEmailTemplate } from "@/templates/emails/auth/verify-email.template";
// import { gradesPublishedTemplate } from "@/templates/emails/grades/grades-published.template";
// import { env } from "@/config/env.config";

// class EmailService {
//     // private transporter = emailConfig.getTransporter();
//     private from = `${env.EMAIL_FROM_NAME} <${env.EMAIL_FROM_ADDRESS}>`;

//     private async send(to: string, subject: string, html: string, text: string = '') {
//         try {
//             await this.transporter.sendMail({
//                 from: this.from,
//                 to,
//                 subject,
//                 html,
//                 text
//             });
//             console.log(`Email sent to: ${to}`);
//         } catch (err: any) {
//             console.error("Failed to send email:", err.message);
//         }
//     }

//     // --- AUTH ----
//     async verifyEmail(to: string, name: string, token: string) {
//         const { subject, html, text } = verifyEmailTemplate(name, token);
//         return this.send(to, subject, html, text);
//     }

//     async sendResetPassword(to: string, name: string, token: string) {
//         const { subject, html, text } = resetPasswordTemplate(name, token);
//         return this.send(to, subject, html, text);
//     }

//     // --- ASSIGNMENT ------
//     async sendAssignmentPublished(to: string, name: string, data: {
//         assignment_id: string,
//         assignment_title: string,
//         due_date: string
//     }) {
//         const { subject, html, text } = assignmentPublishTemplate(name, data);
//         return this.send(to, subject, html, text);
//     }

//     async sendSubmissionReceived(to: string, name: string, data: {
//         assignmentTitle: string,
//         attemptNumber: number,
//         submittedAt: string
//     }) {
//         const { subject, html, text } = submissionReceivedTemplate(name, data);
//         return this.send(to, subject, html, text);
//     }

//     // --- GRADES ------
//     async sendGradesPublished (to: string, name: string, payload: {
//         assignmentTitle: string,
//         assignmentId: string
//     }) { 
//         const { subject, html, text } = gradesPublishedTemplate(name, payload);
//         return this.send(to, subject, html, text);
//     }

// };

// export const emailSerice = new EmailService();