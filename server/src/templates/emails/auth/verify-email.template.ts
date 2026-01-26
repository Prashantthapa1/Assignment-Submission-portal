// import { env } from "@/config/env.config"
// import { baseTemplate } from "../base.Template";

// export const verifyEmailTemplate = (name: string, token: string) => {
//     const url = `${env.CLIENT_URL}/verify-email?token=${token}`;

//   const html = baseTemplate(`
//     <h2 style="margin:0 0 10px;">Verify your email</h2>
//     <p>Hi ${name},</p>
//     <p>Please verify your email address to activate your account.</p>
//     <p><a href="${url}" style="display:inline-block;background:#4f46e5;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;">Verify Email</a></p>
//     <p style="color:#6b7280;font-size:12px;">If the button doesn't work, copy and paste:</p>
//     <p style="word-break:break-all;font-size:12px;color:#4f46e5;">${url}</p>
//   `);

//   const text = `Hi ${name}\nPlease verify your email:\n${url}\n`;

//   return { subject: `Verify your email-${env.EMAIL_FROM_NAME}`, html, text };
// }