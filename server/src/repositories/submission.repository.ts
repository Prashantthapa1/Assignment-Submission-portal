import { AssignmentSubmissionStats, CreateSubmissionInput, StudentAttemptInfo, Submission, SubmissionFileInfo, SubmissionFilters, SubmissionStatus, SubmissionSummary, SubmissionWithDetails, SubmissionWithStudent } from "@/types/submission.types";
import { BaseRepository } from "./BaseRepository";
import { db } from "@/config/db.config";
import { RowDataPacket } from "mysql2";
import { generateUUID } from "@/utils/uuid.utils";
import { PaginatedResult } from "@/types/common.types";
import { User } from "@/types/user.types";


const MAX_ATTEMPTS = 3;

class SubmissionRepository extends BaseRepository<Submission> {
    constructor() {
        super('submissions')
    };

    async createSubmission(
        assignment_id: string,
        student_id: string,
        status: SubmissionStatus,
        file: SubmissionFileInfo,
        content?: string
    ): Promise<Submission> {
        const id = generateUUID();
        const attemptNumber = await this.getNextAttemptNumber(assignment_id, student_id);

        if(attemptNumber > MAX_ATTEMPTS) {
            throw new Error("Maximum submission reached");
        }

        await this.makeLastSubmittedFalse(assignment_id, student_id);

        const sql = `
            INSERT INTO submissions (
                  id, assignment_id, student_id, attempt_number,
                  file_url, file_public_id, file_name, file_size,
                  content, status, is_final, 
                  submitted_at 
            )
             VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())    
            `;

        await db.execute(sql, [
            id,
            assignment_id,
            student_id, 
            attemptNumber,

            file.file_url,
            file.file_public_id,
            file.file_name,
            file.file_size,

            content || null,
            status,
            true,
        ]);

        const submission = await this.findById(id);
        if(!submission) {
            throw new Error("Failed to retrieve submitted assignment")
        }
        return submission;
    };

    async getAssignmentSubmissions (
        assignment_id: string,
        filters: SubmissionFilters,
    ): Promise<PaginatedResult<SubmissionSummary>> {
        const {
            status,
            student_id,
            is_final,
            search,
            page = 1,
            limit = 10,
            sort_by = 'created_at',
            sort_order = 'DESC'
        } = filters;

        const pageNum = Number(page);
        const limitNum = Number(limit);

        const conditions: string[] = ['s.assignment_id=?'];
        const params: unknown[] = [assignment_id];
        
        if(status) {
            conditions.push('s.status=?');
            params.push(status);
        }

        if(student_id) {
            conditions.push('s.student_id=?');
            params.push(student_id);
        }

        if(is_final !== undefined) {
            conditions.push('s.is_final=?');
            params.push(String(is_final) === 'true' ? 1 : 0);
        }

        if (search) {
             conditions.push('(u.name LIKE ? OR u.email LIKE ?)');
             params.push(`%${search}%`, `%${search}%`);
        }

        const whereClause = ` WHERE ${conditions.join(' AND ')}`;

        const sortFields = ['status', 'attempt_number', 'created_at', 'submitted_at'];
        const safeSortBy = sortFields.includes(sort_by) ? sort_by : 'created_at';
        const safeSortOrder = sort_order === 'ASC' ? 'ASC' : 'DESC';

        const countSql = `SELECT COUNT(*) AS total FROM submissions s INNER JOIN users u ON s.student_id = u.id ${whereClause}`;
        const countRows = await db.query<(RowDataPacket & ({ total: number }))[]>(countSql, params);
        const total = countRows[0].total;

        const offset = (pageNum - 1) * limitNum;
        const totalPages = Math.ceil(total / limitNum);

        const sql = `
          SELECT 
            s.id,
            s.assignment_id,
            a.title AS assignment_title,
            s.student_id,
            u.name AS student_name,
            u.email AS student_email,
            s.attempt_number,
            s.status,
            s.is_final,
            s.status = 'late' AS is_late,
            s.submitted_at,
            g.id IS NOT NULL AS has_grade
          FROM submissions s
          INNER JOIN users u ON s.student_id = u.id
          INNER JOIN assignments a ON s.assignment_id = a.id
          LEFT JOIN grades g ON s.id = g.submission_id
          ${whereClause}
          ORDER BY s.${safeSortBy} ${safeSortOrder}
          LIMIT ? OFFSET ?
        `;

        const rows = await db.query<(SubmissionSummary & RowDataPacket)[]>(
            sql,
            [ ...params, limitNum, offset ]
        );

        const submissions = rows.map(row => ({
            ...row,
            is_final: Boolean(row.is_final),
            is_late: Boolean(row.is_late),
            has_grade: Boolean(row.has_grade)
        }));

        return {
            data: submissions,
            pagination: {
                total: total,
                page: pageNum,
                limit: limitNum,
                totalPages: totalPages,
                hasPrev: pageNum > 1,
                hasNext: pageNum < totalPages
            },
        };
    }

    async getNextAttemptNumber(
        assignment_id: string,
        student_id: string
    ): Promise<number> {
        const count = await this.countAttemptNumber(assignment_id, student_id);
        return count + 1;
    };

    async getMyAssignmentSubmissions (
        assignment_id: string,
        student_id: string
    ): Promise<Submission[]> {
        const sql = `
            SELECT s.* FROM submissions s 
            WHERE assignment_id=? AND student_id=? 
            ORDER BY attempt_number DESC
        `;
        const rows = await db.query<(Submission & RowDataPacket)[]>(sql, [assignment_id, student_id]);
        return rows;
    };   

    async getByAssignmentAndStudent (
        assignment_id: string,
        student_id: string
    ): Promise<Submission[]> {
        const sql = `
            SELECT 
                s.*,
                CASE 
                    WHEN a.grades_published = 1 THEN g.score 
                    ELSE NULL 
                END AS grade,
                CASE 
                    WHEN a.grades_published = 1 THEN g.feedback 
                    ELSE NULL 
                END AS feedback
            FROM submissions s 
            JOIN assignments a ON s.assignment_id = a.id
            LEFT JOIN grades g ON s.id = g.submission_id
            WHERE s.assignment_id=? AND s.student_id=? 
            ORDER BY s.attempt_number DESC
        `;
        return await db.query<(Submission & RowDataPacket)[]>(sql, [assignment_id, student_id]);
    };    

  async getFinalSubmissionsForGrading(
    assignmentId: string
  ): Promise<SubmissionWithStudent[]> {
    const sql = `
      SELECT 
        s.*,
        u.name AS student_name,
        u.email AS student_email
      FROM submissions s
      INNER JOIN users u ON s.student_id = u.id
      WHERE s.assignment_id = ? AND s.is_final = TRUE
      ORDER BY s.submitted_at ASC
    `;

    return db.query<(SubmissionWithStudent & RowDataPacket)[]>(sql, [assignmentId]);
  }

    async getAttemptInfo (
        assignment_id: string,
        student_id: string
    ): Promise<StudentAttemptInfo> {
        const submissions = await this.getByAssignmentAndStudent(assignment_id, student_id);
        const total_attempts = submissions.length;
        const remaining_attempts = MAX_ATTEMPTS - total_attempts;
        const final_submission = submissions.find(s => s.is_final) || null;

        return {
            submissions: submissions,
            total_attempts: total_attempts,
            remaining_attempts: remaining_attempts,
            final_submission: final_submission,
            can_submit: remaining_attempts > 0,
        };
    }

    async getAssignmentStats (
        assignment_id: string
    ): Promise<AssignmentSubmissionStats> {
        const sql = `
            SELECT 
                COUNT(DISTINCT s.student_id) AS submitted_count,
                SUM(CASE WHEN s.status = 'late' AND is_final = TRUE THEN 1 ELSE 0 END) AS late_count,
                SUM(CASE WHEN s.status = 'graded' AND is_final = TRUE THEN 1 ELSE 0 END) AS graded_count
            FROM submissions s
            WHERE s.assignment_id =? AND s.is_final = TRUE
        `;

        const countSql = `SELECT COUNT(*) AS total FROM users WHERE role='student'`;
        const [statsRows, totalCount] = await Promise.all([
            db.query<(RowDataPacket & {
                submitted_count: number,
                late_count: number,
                graded_count: number
            })[]>(sql, [assignment_id]),
            db.query<(RowDataPacket & { total: number })[]>(countSql)
        ]);

        const stats = statsRows[0];
        const total_students = totalCount[0].total;
        const submitted_count = Number(stats.submitted_count) || 0;
        const pending = total_students - submitted_count;
        const submission_rate = submitted_count > 0 ? (submitted_count / total_students) * 100 : 0;

        return {
            total_students: total_students,
            submitted_count: submitted_count,
            pending_count: Number(pending) || 0,
            late_count: Number(stats.late_count) || 0,
            graded_count: Number(stats.graded_count) || 0,
            submission_rate: Math.round(submission_rate * 100) / 100 || 0
        }
    };

    async deleteSubmission (
        submission_id: string
    ): Promise<boolean> {
        const sql = 'DELETE FROM submissions WHERE id=? AND is_final=FALSE';
        const result = await db.execute(sql, [submission_id]);
        return result.affectedRows > 0;
    }

    async countAttemptNumber(
        assignment_id: string,
        student_id: string
    ): Promise<number> {
        const sql = `
            SELECT COUNT(*) AS attempt_numbers
            FROM submissions WHERE assignment_id=? AND student_id=?
        `;
        
        const rows = await db.query<(RowDataPacket & ({ attempt_numbers: number }))[]>(sql, [assignment_id, student_id]);
        return rows[0].attempt_numbers || 0;
    };

    async makeLastSubmittedFalse(
        assignment_id: string,
        student_id: string
    ): Promise<void> {
        const sql = 'UPDATE submissions SET is_final=FALSE WHERE assignment_id=? AND student_id=?';
        
        await db.execute(sql, [assignment_id, student_id]);
    }

    async canSubmit(
        assignment_id: string,
        student_id: string
    ): Promise<boolean> {
        const count = await this.countAttemptNumber(assignment_id, student_id);
        return count < MAX_ATTEMPTS;
    }

    async findByIdWithDetails (
        submission_id: string
    ): Promise<SubmissionWithDetails | null> {
        const sql = `
            SELECT 
              s.*,
              u.name AS student_name,
              u.email AS student_email,
              a.title AS assignment_title,
              a.due_date AS assignment_due_date,
              a.max_score AS assignment_max_score
            FROM submissions s
            INNER JOIN users u ON s.student_id = u.id
            INNER JOIN assignments a ON s.assignment_id = a.id
            WHERE s.id=?
        `;

        const rows = await db.query<(SubmissionWithDetails & RowDataPacket)[]>(sql, [submission_id]);
        return rows[0] || null;
    }

    async getDistinctStudentsForAssignment(assignment_id: string): Promise<User[]> {
        const sql = `
            SELECT DISTINCT u.id, u.name, u.email, u.role, u.password, u.created_at, u.is_verified
            FROM users u
            INNER JOIN submissions s ON s.student_id = u.id
            WHERE s.assignment_id = ?
        `;
        const rows = await db.query<(User & RowDataPacket)[]>(sql, [assignment_id]);
        return rows;
    }

}

export const submissionRepository = new SubmissionRepository();