import { Assignment, AssignmentFileInfo, AssignmentFilters, AssignmentStatus, AssignmentSummary, AssignmentWithTeacher, CreateAssignmentDTO, TeacherStats, UpdateAsssignmentDTO, UploadFileDTO } from "@/types/assignments.types";
import { BaseRepository } from "./BaseRepository";
import { generateUUID } from "@/utils/uuid.utils";
import { db } from "@/config/db.config";
import { RowDataPacket } from "mysql2";
import { PaginatedResult } from "@/types/common.types";


class AssignmentRepository extends BaseRepository<Assignment | null> {
    constructor() {
        super('assignments');
    }

    async create(teacher_id: string, data: CreateAssignmentDTO): Promise<Assignment> {
        const id = generateUUID();
        const sql = `
            INSERT INTO assignments (
                id, title, description, max_score, due_date, status, teacher_id, grace_period_days
            )
            VALUES(?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await db.execute(sql, [
            id,
            data.title,
            data.description || null,
            data.max_score || 100,
            new Date(data.due_date),
            'draft',
            teacher_id,
            data.grace_period_days || 7
        ]);

        const assignment = await this.getAssignmentById(id);
        if (!assignment) {
            throw new Error("Failed create assignment");
        }
        return assignment;
    }

    async publishGrades (assignment_id: string): Promise<boolean> {
        const sql = 'UPDATE assignments SET grades_published=TRUE WHERE id=?';
        const result = await db.execute(sql, [assignment_id]);
        return result.affectedRows > 0;
    }

    // get
    async getAssignmentById(id: string):Promise<Assignment | null> {
        const sql = `
            SELECT * FROM assignments WHERE id=?
        `;

        const rows = await db.query<(Assignment & RowDataPacket)[]>(sql, [id]);
        return rows[0] || null;
    }

    async getAssignmentWithTeacher(id: string): Promise<AssignmentWithTeacher | null> {
        const sql = `
            SELECT 
            a.*, 
            u.name as teacher_name,
            u.email as teacher_email
            FROM assignments a
            INNER JOIN users u ON a.teacher_id = u.id
            WHERE a.id=?
        `;

        const rows = await db.query<(AssignmentWithTeacher & RowDataPacket)[]>(sql, [id]);
        return rows[0] || null;
    }

    async getAllAssignments(filters: AssignmentFilters): Promise<PaginatedResult<AssignmentSummary>> {
        const {
            status,
            teacher_id,
            search,
            due_before,
            due_after,
            is_overdue,
            page = 1,
            limit=10,
            sort_by = "created_at",
            sort_order = 'DESC'
        } = filters;

        // Convert page and limit to numbers
        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 10;

        const conditions: string[] = [];
        const params: unknown[] = [];

        if(status) {
            conditions.push('a.status=?');
            params.push(status);
        }

        if(teacher_id) {
            conditions.push('a.teacher_id=?');
            params.push(teacher_id);
        }

        if(search) {
            conditions.push('(a.title LIKE ? OR a.description LIKE ?)');
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern);
        }

        if(due_before) {
            conditions.push('a.due_date <= ?');
            params.push(due_before);
        }

        if(due_after) {
            conditions.push('a.due_date >= ?')
            params.push(due_after);
        }

        if(is_overdue === true || String(is_overdue) === 'true') {
            conditions.push('a.due_date < NOW()');
        }

        const whereClause = conditions.length > 0 
                    ? ` WHERE ${conditions.join(" AND ")}`
                    : '';

        const allowedSortFields = ['title', 'due_date', 'created_at', 'max_score', 'status'];
        const safeSortBy = allowedSortFields.includes(sort_by || '') 
            ? sort_by 
            : 'created_at';
        const safeSortOrder = sort_order === "ASC" ? 'ASC' : 'DESC';

        const countSql = `
            SELECT COUNT(*) as total
            FROM assignments a
            INNER JOIN users u ON a.teacher_id = u.id
            ${whereClause}
        `;

        const countRows = await db.query<(RowDataPacket & ({ total: number }))[]>(countSql, params);
        const total = countRows[0]?.total || 0;

        const offset = (pageNum - 1) * limitNum;
        const sql = `
            SELECT
              a.id,
              a.title,
              a.description,
              a.teacher_id,
              u.name AS teacher_name,
              a.due_date,
              a.max_score,
              a.status,
              a.file_url IS NOT NULL AS has_file,
              a.created_at,
              a.due_date < NOW() AS is_overdue
            FROM assignments a
            INNER JOIN users u ON a.teacher_id = u.id
            ${whereClause}
            ORDER BY a.${safeSortBy} ${safeSortOrder}
            LIMIT ? OFFSET ?
        `;  

        const rows = await db.query<(AssignmentSummary & RowDataPacket)[]>(
            sql,
            [...params, limitNum, offset]
        );

        const assignments = rows.map(row => ({
            ...row,
            has_file: Boolean(row.has_file),
            is_overdue: Boolean(row.is_overdue)
        }));

        const totalPages = Math.ceil(total / limitNum);

        return {
            data: assignments,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages,
                hasNext: pageNum < totalPages,
                hasPrev: pageNum > 1
            },
        };
    };

    async getAssignmentByTeacherId(
        teacher_id: string, 
        filters: Omit<AssignmentFilters, 'teacher_id'> = {}
    ):Promise<PaginatedResult<AssignmentSummary>> {
        return this.getAllAssignments({ ...filters, teacher_id: teacher_id });
    };

    async findPublished (
        status: AssignmentStatus,
        filters: Omit<AssignmentFilters, 'status'> = {}
    ): Promise<PaginatedResult<AssignmentSummary>> {
        return this.getAllAssignments({ ...filters, status: status });
    }

    async getMyStats(teacher_id: string): Promise<TeacherStats> {
        const sql = `
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
                SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
                SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed
            FROM assignments 
            WHERE teacher_id=?
        `;

        const stats = await db.query<(RowDataPacket & {
            total: number,
            draft: number,
            published: number,
            closed: number
        })[]>(sql, [teacher_id]);

        return {
            total: Number(stats[0].total) || 0,
            draft: Number(stats[0].draft) || 0,
            published: Number(stats[0].published) || 0,
            closed: Number(stats[0].closed) || 0
        };
    };

    // update
    async updateAssignment(assignment_id: string, data: UpdateAsssignmentDTO): Promise<Assignment | null> {
        const fields: string[] = [];
        const values: unknown[] = [];

        if(data.title !== undefined) {
            fields.push('title=?');
            values.push(data.title);
        };

        if(data.description !== undefined) {
            fields.push('description=?');
            values.push(data.description)
        };

        if(data.max_sore !== undefined) {
            fields.push('max_score=?');
            values.push(data.max_sore);
        };

        if(data.due_date !== undefined) {
            fields.push('due_date=?');
            values.push(new Date(data.due_date));
        };

        if(values.length === 0) {
            return this.getAssignmentById(assignment_id);
        }

        const sql = `UPDATE assignments SET ${fields.join(', ')} WHERE id=?`;
        await db.execute(sql, [...values, assignment_id]);

        const updated = await this.getAssignmentById(assignment_id);
        if(!updated){
            throw new Error("Failed to update assignment");
        }

        return updated;
    }   

    async updateFile(id: string, data: UploadFileDTO):Promise<Assignment> {
        const sql = `
            UPDATE assignments 
            SET file_url=?, file_name=?, file_public_id=?, file_size=? 
            WHERE id=?
        `;

       await db.execute(sql, [
            data.file_url,
            data.file_name,
            data.file_public_id,
            data.file_size,
            id
        ]);

        const rows = await this.getAssignmentById(id) as Assignment;
        return rows;
    }

    async updateAssignmentStatus(id: string, status: string): Promise<boolean> {
        const sql = 'UPDATE assignments SET status=? WHERE id=?';
        const result = db.execute(sql, [status, id]);
        return (await result).affectedRows > 0;
    }

    async removeFiles(assignment_id: string): Promise<boolean> {
        const sql = `
        UPDATE assignments SET 
        file_url = NULL, file_public_id = NULL, file_size = NULL, file_name = NULL
        WHERE id=?
        `;
        
        const rows = await db.execute(sql, [assignment_id]);
        return rows.affectedRows > 0;
    }
    
    async isOwner(assignment_id: string, teacher_id: string): Promise<boolean> {
        const sql = 'SELECT 1 FROM assignments WHERE id=? AND teacher_id=? LIMIT 1';
        const rows = await db.query<RowDataPacket[]>(sql, [assignment_id, teacher_id]);
        return rows.length > 0;
    }

    async getFileInfo(assignmen_id: string):Promise<AssignmentFileInfo | null> {
        const sql = `
            SELECT file_url, filer_public_id, file_name, file_size
            FROM assignments
            WHERE id=?
        `;

        const rows = await db.query<(AssignmentFileInfo & RowDataPacket)[]>(sql, [assignmen_id]);
        return rows[0] || null;
    }

    async hasFile(assignmen_id: string): Promise<boolean> {
        const sql = 'SELECT 1 FROM assignments WHERE id=? AND file_url IS NOT NULL LIMIT 1';
        const rows = await db.query<RowDataPacket[]>(sql, [assignmen_id]);
        return rows.length > 0;
    }

};

export const assignmentRepository = new AssignmentRepository();