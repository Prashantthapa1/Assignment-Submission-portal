// import { env } from '@/config/env.config';
// import { baseTemplate } from '../base.Template';

// export const gradesPublishedTemplate = (name: string, data: {
//   assignmentTitle: string;
//   assignmentId: string;
// }) => {
//   const url = `${env.CLIENT_URL}/assignments/${data.assignmentId}`;

//   const html = baseTemplate(`
//     <h2 style="margin:0 0 10px;">Grades released</h2>
//     <p>Hi ${name},</p>
//     <p>Grades have been released for:</p>
//     <p><strong>${data.assignmentTitle}</strong></p>
//     <p><a href="${url}" style="display:inline-block;background:#4f46e5;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;">View Grades</a></p>
//   `);

//   const text = `Hi ${name}\nGrades released for ${data.assignmentTitle}\n${url}\n`;

//   return { subject: `Grades released - ${data.assignmentTitle}`, html, text };
// };