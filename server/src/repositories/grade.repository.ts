import { CreateGradeDTO, Grade, GradeWithDetails } from "@/types/grade.types";
import { BaseRepository } from "./BaseRepository";
import { generateUUID } from "@/utils/uuid.utils";
import { db } from "@/config/db.config";
import { RowDataPacket } from "mysql2";


export class GradeRepository extends BaseRepository<Grade> {

    constructor() {
        super('grades');
    }

    async save(
        submission_id: string,
        graded_by: string,
        data: CreateGradeDTO
    ): Promise<Grade> {
        const id = generateUUID();

        const sql = `
            INSERT INTO grades (
              id, submission_id, graded_by, score, potential_score, feedback, graded_at
            ) VALUES (?, ?,?,?,?,?, NOW())
            ON DUPLICATE KEY UPDATE
                graded_by = VALUES(graded_by),
                score = VALUES(score),
                potential_score = VALUES(potential_score),
                feedback = VALUES(feedback),
                graded_at = NOW()
        `;

        await db.execute(sql, [
            id, 
            submission_id,
            graded_by,
            data.score,
            data.potential_score || null,
            data.feedback
        ]);

        await db.execute(
            "UPDATE submissions SET status = 'graded' WHERE id=?",
            [submission_id]
        );

        const grade = await this.findBySubmissionId(submission_id);
        if(!grade) throw new Error('Failed to save grade');
        
        return grade;
    }

    async findBySubmissionId(submission_id: string): Promise<Grade | null> {
        const sql = 'SELECT * FROM grades WHERE submission_id = ?';
        const rows = await db.query<(Grade & RowDataPacket)[]>(sql, [submission_id]);
        return rows[0] || null; 
    }

    async findByStudentId(
        student_id: string, 
        includeUnpublished: boolean = false, 
        teacher_id?: string
    ): Promise<GradeWithDetails[]> {
        // Condition for visibility of the Assignment itself (Drafts hidden for students)
        // If includeUnpublished is true (Teacher/Admin), drafts are authorized (subject to teacher_id filter).
        // If false (Student), exclude drafts.
        const assignmentVisibility = includeUnpublished ? '' : "AND a.status != 'draft'";

        // Condition for filtering by specific teacher (e.g. Teacher viewing their own students)
        const teacherCondition = teacher_id ? 'AND a.teacher_id = ?' : '';
        
        const params: any[] = [student_id];
        if (teacher_id) {
            params.push(teacher_id);
        }

        // Logic for Grade Visibility:
        // If includeUnpublished is true -> Show score regardless of a.grades_published
        // If includeUnpublished is false -> Show score ONLY if a.grades_published = 1. Else NULL.
        // We use CASE WHEN in SQL to handle this field-level security.
        
        const sql = `
            SELECT
               g.id,
               g.graded_at,
               g.created_at,
               g.modified_at,
               s.id AS submission_id,
               s.status AS submission_status,
               s.submitted_at,
               (s.status = 'late') AS is_late,
               
               CASE 
                 WHEN (a.grades_published = 1 OR ${includeUnpublished === true}) THEN g.score 
                 ELSE NULL 
               END AS score,

               CASE 
                 WHEN (a.grades_published = 1 OR ${includeUnpublished === true}) THEN g.potential_score 
                 ELSE NULL 
               END AS potential_score,

               CASE 
                 WHEN (a.grades_published = 1 OR ${includeUnpublished === true}) THEN g.feedback 
                 ELSE NULL 
               END AS feedback,

               CASE 
                 WHEN (a.grades_published = 1 OR ${includeUnpublished === true}) THEN g.graded_by 
                 ELSE NULL 
               END AS graded_by,

               u_grader.name AS grader_name,
               u_grader.email AS grader_email,
               u_student.name AS student_name,
               u_student.email AS student_email,
               a.id AS assignment_id,
               a.title AS assignment_title,
               a.title,
               a.due_date,
               a.max_score AS assignment_max_score,
               a.status AS assignment_status
            FROM assignments a
            JOIN users u_student ON u_student.id = ?
            LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = u_student.id
            LEFT JOIN grades g ON s.id = g.submission_id
            LEFT JOIN users u_grader ON g.graded_by = u_grader.id
            WHERE 1=1 
            ${assignmentVisibility} 
            ${teacherCondition}
            ORDER BY a.created_at DESC
        `;

        return db.query<(GradeWithDetails & RowDataPacket)[]>(sql, params);
    };

    async update(
        submission_id: string,
        graded_by: string,
        data: CreateGradeDTO
    ): Promise<Grade> {
        const sql = `
            UPDATE grades 
            SET graded_by = ?, score = ?, potential_score = ?, feedback = ?, graded_at = NOW()
            WHERE submission_id = ?
        `;

        await db.execute(sql, [
            graded_by,
            data.score,
            data.potential_score || null,
            data.feedback || null,
            submission_id
        ]);

        const grade = await this.findBySubmissionId(submission_id);
        if (!grade) throw new Error('Failed to update grade');
        
        return grade;
    }
}

export const gradeRepositoy = new GradeRepository();