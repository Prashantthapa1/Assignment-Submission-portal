// import { env } from "@/config/env.config"
// import { baseTemplate } from "../base.Template";


// export const resetPasswordTemplate = (name: string, token: string) => {
//     const url = `${env.CLIENT_URL}/reset-password?token=${token}`;

//     const html = baseTemplate(`
//     <h2 style="margin:0 0 10px;">Reset your password</h2>
//     <p>Hi ${name},</p>
//     <p>Click below to reset your password.</p>
//     <p><a href="${url}" style="display:inline-block;background:#4f46e5;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;">Reset Password</a></p>
//     <p style="color:#6b7280;font-size:12px;">If the button doesn't work, copy and paste:</p>
//     <p style="word-break:break-all;font-size:12px;color:#4f46e5;">${url}</p>
//   `);

//   const text = `Hi ${name}\nReset your password: \n${url}\n`;
//   return { subject: `Reset your password - ${env.EMAIL_FROM_NAME}`, html, text };
// };