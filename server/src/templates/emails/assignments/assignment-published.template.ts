// import { env } from "@/config/env.config"
// import { baseTemplate } from "../base.Template";


// export const assignmentPublishTemplate = (name: string, data: {
//     assignment_title: string,
//     due_date: Date | string,
//     assignment_id: string,
// }) => {
//     const url = `${env.CLIENT_URL}/assignments/${data.assignment_id}`;

//   const html = baseTemplate(`
//     <h2 style="margin:0 0 10px;">New assignment published</h2>
//     <p>Hi ${name},</p>
//     <p><strong>${data.assignment_title}</strong> has been published.</p>
//     <p><strong>Due:</strong> ${data.due_date}</p>
//     <p><a href="${url}" style="display:inline-block;background:#4f46e5;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;">View Assignment</a></p>
//   `);

//   const text = `Hi ${name}\nNew assignment: ${data.assignment_title}\nDue: ${data.due_date}\n${url}\n`;

//   return { subject: `New assignment: ${data.assignment_title}`, html, text };

// }