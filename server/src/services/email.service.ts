import { Resend } from 'resend';
import emailConfig from "@/config/email.config";
import { assignmentPublishTemplate } from "@/templates/emails/assignments/assignment-published.template";
import { submissionReceivedTemplate } from "@/templates/emails/assignments/submission-received.template";
import { resetPasswordTemplate } from "@/templates/emails/auth/reset-password.template";
import { verifyEmailTemplate } from "@/templates/emails/auth/verify-email.template";
import { gradesPublishedTemplate } from "@/templates/emails/grades/grades-published.template";
import { ApiError } from "@/utils/ApiError";
import { env } from "@/config/env.config";

class EmailService {
    private transporter = emailConfig.getTransporter();
    private resend?: Resend;
    private from = `${env.EMAIL_FROM_NAME} <${env.EMAIL_FROM_ADDRESS}>`;

    constructor() {
        if (env.RESEND_API_KEY) {
            this.resend = new Resend(env.RESEND_API_KEY);
        }
    }

    private async send(to: string, subject: string, html: string, text: string = '') {
        try {
            // Try Resend first
            if (this.resend) {
                const { error } = await this.resend.emails.send({
                    from: this.from,
                    to: [to],
                    subject,
                    html
                });
                if (error) console.error("Resend Error:", error);
                return;
            }

            // Fallback to SMTP
            await this.transporter.sendMail({
                from: this.from,
                to,
                subject,
                html,
                text
            });
            console.log(`Email sent to: ${to}`);
        } catch (err: any) {
            console.error("Failed to send email:", err.message);
            // Don't throw error to prevent crashing, just log it
        }
    }

    // --- AUTH ----
    async verifyEmail(to: string, name: string, token: string) {
        const { subject, html, text } = verifyEmailTemplate(name, token);
        return this.send(to, subject, html, text);
    }

    async sendResetPassword(to: string, name: string, token: string) {
        const { subject, html, text } = resetPasswordTemplate(name, token);
        return this.send(to, subject, html, text);
    }

    // --- ASSIGNMENT ------
    async sendAssignmentPublished(to: string, name: string, data: {
        assignment_id: string,
        assignment_title: string,
        due_date: string
    }) {
        const { subject, html, text } = assignmentPublishTemplate(name, data);
        return this.send(to, subject, html, text);
    }

    async sendSubmissionReceived(to: string, name: string, data: {
        assignmentTitle: string,
        attemptNumber: number,
        submittedAt: string
    }) {
        const { subject, html, text } = submissionReceivedTemplate(name, data);
        return this.send(to, subject, html, text);
    }

    // --- GRADES ------
    async sendGradesPublished (to: string, name: string, payload: {
        assignmentTitle: string,
        assignmentId: string
    }) { 
        const { subject, html, text } = gradesPublishedTemplate(name, payload);
        return this.send(to, subject, html, text);
    }

};

export const emailSerice = new EmailService();