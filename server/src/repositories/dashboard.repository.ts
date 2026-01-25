

import { db } from "@/config/db.config";
import { RowDataPacket } from "mysql2";

export interface AdminStats {
    totalUsers: number;
    totalAssignments: number;
    totalSubmissions: number;
}

export interface TeacherStats {
    totalAssignments: number;
    pendingReviews: number;
    totalStudents: number;
}

export interface StudentStats {
    totalAssignments: number;
    completedAssignments: number;
    pendingAssignments: number;
}

class DashboardRepository {
    
    async getAdminStats(): Promise<AdminStats> {
        const sql = `
            SELECT
            (SELECT COUNT(*) FROM users) as totalUsers,
            (SELECT COUNT(*) FROM assignments) as totalAssignments,
            (SELECT COUNT(*) FROM submissions) as totalSubmissions
        `;
        const rows = await db.query<(RowDataPacket & AdminStats)[]>(sql);
        return rows[0];
    }

    async getTeacherStats(teacher_id: string): Promise<TeacherStats> {
        const sql = `
            SELECT
            (SELECT COUNT(*) FROM assignments WHERE teacher_id=?) as totalAssignments,
            (
                SELECT COUNT(*) 
                FROM submissions s 
                JOIN assignments a ON s.assignment_id = a.id 
                WHERE a.teacher_id=? AND s.status='submitted'
            ) as pendingReviews,
            (
                SELECT COUNT(DISTINCT s.student_id) 
                FROM submissions s 
                JOIN assignments a ON s.assignment_id = a.id 
                WHERE a.teacher_id=?
            ) as totalStudents
        `;
        const rows = await db.query<(RowDataPacket & TeacherStats)[]>(sql, [teacher_id, teacher_id, teacher_id]);
        return rows[0];
    }

    async getStudentStats(student_id: string): Promise<StudentStats> {
        // First get total published assignments
        const totalSql = `SELECT COUNT(*) as total FROM assignments WHERE status='published' OR status='closed'`;
        const totalRows = await db.query<(RowDataPacket & {total: number})[]>(totalSql);
        const totalAssignments = totalRows[0].total;

        // Get completed (submitted or graded)
        const completedSql = `
            SELECT COUNT(DISTINCT assignment_id) as completed 
            FROM submissions 
            WHERE student_id=? AND status IN ('submitted', 'graded')
        `;
        const completedRows = await db.query<(RowDataPacket & {completed: number})[]>(completedSql, [student_id]);
        const completedAssignments = completedRows[0].completed;

        return {
            totalAssignments,
            completedAssignments,
            pendingAssignments: totalAssignments - completedAssignments
        };
    }
}

export const dashboardRepository = new DashboardRepository();
