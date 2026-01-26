// import { env } from "@/config/env.config";

// export const baseTemplate = (content: string, previewText = ''): string => {
//     const year = new Date().getFullYear();

//     return `
//         <!doctype html>
//         <html>
//         <head>
//         <meta charset="utf-8" />
//         <meta name="viewport" content="width=device-width, initial-scale=1" />
//         ${previewText ? `<meta name="description" content="${previewText}">` : ''}
//         </head>
//         <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,sans-serif;">
//         <div style="max-width:600px;margin:0 auto;padding:24px;">
//             <div style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,.06)">
//             <div style="background:#4f46e5;color:white;padding:20px;text-align:center;font-weight:700;font-size:18px;">
//                 ${env.EMAIL_FROM_NAME}
//             </div>
//             <div style="padding:24px;color:#111827;line-height:1.6;">
//                 ${content}
//             </div>
//             <div style="padding:16px 24px;background:#f9fafb;color:#6b7280;font-size:12px;text-align:center;">
//                 © ${year} ${env.EMAIL_FROM_NAME}. All rights reserved.
//             </div>
//             </div>
//         </div>
//         </body>
//         </html>
//   `;
// }