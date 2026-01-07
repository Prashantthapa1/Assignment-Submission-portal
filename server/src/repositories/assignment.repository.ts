import { BaseRepository } from "./BaseRepository";
import { generateUUID } from "@/utils/uuid.utils";
import { db } from "@/config/db.config";
import { RowDataPacket } from "mysql2";
import { PaginatedResult } from "@/types/common.types";
import { 
    Assignment, 
    AssignmentFileInfo, 
    AssignmentFilters, 
    AssignmentStatus, 
    AssignmentSummary, 
    AssignmentWithTeacher, 
    CreateAssignmentDTO, 
    UpdateAssignmentDTO 
} from "@/types/assignments.types";

class AssignmentRepository extends BaseRepository<Assignment> {
    constructor() {
        super('assignments');
    }

    async create(
        teacherId: string,
        data: CreateAssignmentDTO
    ): Promise<Assignment | null> {
        const id = generateUUID();

        const sql = `
            INSERT INTO assignments (
              id, title, description, teacher_id, due_date, max_score, status
            ) VALUES (?,?,?,?,?,?,?)
        `;

        await db.execute(sql, [
            id, 
            data.title,
            data.description || null,
            teacherId, 
            new Date(data.due_date),
            data.max_score || 100,
            'draft'
        ]);

        const assignment = this.findAssignmentById(id);
        if(!assignment) {
            throw new Error('Failed to create assignment');
        }

        return assignment;
    };

    // find assignment by id
    async findAssignmentById(id: string): Promise<Assignment | null> {
        const sql = 'SELECT * FROM assignments WHERE id=?';
        const rows = await db.query<(Assignment & RowDataPacket)[]>(sql, [id]);
        return rows[0] || null;
    };

    // find assignment by id with teacher details
    async findByIdWithTeacher(id: string): Promise<AssignmentWithTeacher | null> {
        const sql = `
            SELECT 
              a.*,
              u.name AS teacher_name,
              u.email AS teacher_email
            FROM assignments a
            INNER JOIN users u ON a.teacher_id = u.id
            WHERE a.id =?
        `;

        const rows = await db.query<(AssignmentWithTeacher & RowDataPacket)[]>(sql, [id]);
        return rows[0] || null;
    };

    // find all assignments 
    async findAllAssignments(
        filters: AssignmentFilters
    ): Promise<PaginatedResult<AssignmentSummary>> {
        const {
            status,
            teacher_id,
            search,
            due_before,
            due_after,
            is_overdue,
            page = 1,
            limit = 10,
            sort_by = 'created_at',
            sort_order = 'DESC',
        } = filters;

        const conditions: string[] = [];
        const params: unknown[] = [];

        if(status) {
            conditions.push('a.status =?');
            params.push(status);
        };

        if(teacher_id) {
            conditions.push('a.teacher_id = ?');
            params.push(teacher_id)
        };

        if(search) {
            conditions.push('(a.title LIKE ? OR a.description LIKE ?)');
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern);
        };

        if (due_before) {
            conditions.push('a.due_date <= ?');
            params.push(new Date(due_before));
        }

        if (due_after) {
            conditions.push('a.due_date >= ?');
            params.push(new Date(due_after));
        }

        if (is_overdue === true) {
            conditions.push('a.due_date < NOW() AND a.status = ?');
            params.push('published');
        }

        const whereClause = conditions.length > 0 
            ? `WHERE ${conditions.join(' AND ')}`
            : '';

        // validate sort field to prevent sql injection
        const allowedSortFields = ['title', 'due_date', 'created_at', 'max_score', 'status'];
        const safeSortBy = allowedSortFields.includes(sort_by) ? sort_by : 'created_at';
        const safeSortOrder = sort_order === 'ASC' ? 'ASC' : 'DESC';

        // get total count
        const countSql = `
            SELECT COUNT(*) as total 
            FROM assignments a
            INNER JOIN users u ON a.teacher_id = u.id
            ${whereClause}
        `;
        const countRows = await db.query<(RowDataPacket & { total: number })[]>(countSql, params);
        const total = countRows[0]?.total || 0;

        const offset = (page - 1) * limit;
        const dataSql = `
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
            dataSql, 
            [...params, limit, offset]
        );

        // convert my sql tiny int to boolean
        const assignments = rows.map(row => ({
            ...row,
            has_file: Boolean(row.has_file),
            is_overdue: Boolean(row.is_overdue),
        }));

        const totalPages = Math.ceil(total / limit);

        return {
            data: assignments,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        };
    }

    // find assignments by teacher id
    async findAssignmentByTeacherId (
        teacherId: string,
        filters: Omit<AssignmentFilters, 'teacher_id'> = {}
    ): Promise<PaginatedResult<AssignmentSummary>> {
        return this.findAllAssignments({ ...filters, teacher_id: teacherId });
    };

    async findPublished (
        filters: Omit<AssignmentFilters, 'status'> = {}
    ): Promise<PaginatedResult<AssignmentSummary>> {
        return this.findAllAssignments({ ...filters, status: 'published' });
    };

    // updaete assignment
    async update(
        id: string,
        data: UpdateAssignmentDTO
    ): Promise<Assignment | null> {
        const fields: string[] = [];
        const values: unknown[] = [];

        if (data.title !== undefined) {
            fields.push('title = ?');
            values.push(data.title);
        }

        if (data.description !== undefined) {
            fields.push('description = ?');
            values.push(data.description);
        }

        if (data.due_date !== undefined) {
            fields.push('due_date = ?');
            values.push(new Date(data.due_date));
        }

        if (data.max_score !== undefined) {
            fields.push('max_score = ?');
            values.push(data.max_score);
        }

        if(fields.length === 0) {
            return this.findAssignmentById(id);
        }

        const sql = `UPDATE assignments SET ${fields.join(', ')} WHERE id=?`;
        values.push(id);

        await db.execute(sql, values); // or [...values, id];
        return this.findAssignmentById(id);
    }

    // update assignment status
    async updateStatus(id: string, status: AssignmentStatus): Promise<boolean> {
        const sql = 'UPDATE assignments SET status=? WHERE id=?';
        const result = await db.execute(sql, [status, id]);
        return result.affectedRows > 0;
    }

    // update assignment file info 
    async updateFile(id: string, fileInfo: AssignmentFileInfo): Promise<boolean> {
        const sql = `
            UPDATE assignments
            SET file_url =?, file_public_id =?, file_name=?, file_size=?
            WHERE id=?
        `;

        const result = await db.execute(sql, [
            fileInfo.file_url,
            fileInfo.file_public_id,
            fileInfo.file_name,
            fileInfo.file_size,
            id
        ]);

        return result.affectedRows > 0;
    }

    // remove assignment file info
    async removeFile(id: string):Promise<boolean> {
        const sql = `
            UPDATE assignments
            SET file_url = NULL, file_public_id = NULL, file_name = NULL, file_size = NULL
            WHERE id = ?
        `;

        const result = await db.execute(sql, [id]);
        return result.affectedRows > 0;
    }

    // delete assignment
    async delete(id: string):Promise<boolean> {
        const sql = 'DELETE FROM assignments WHERE id=?';
        const result = await db.execute(sql, [id]);
        return result.affectedRows > 0;
    }

    // check if assignment exists
    async exists(id: string): Promise<boolean> {
        const sql = 'SELECT 1 FROM assignments WHERE id=? LIMIT 1';
        const rows = await db.query<RowDataPacket[]>(sql, [id]);
        return rows.length > 0;
    }

    async isOwner(assignmentId: string, teacherId: string): Promise<boolean> {
        const sql = 'SELECT 1 FROM assignments WHERE id=? AND teacher_id=? LIMIT 1';
        const rows = await db.query<RowDataPacket[]>(sql, [assignmentId, teacherId]);
        return rows.length > 0;
    }

    // get assignment status
    async getStatus(id: string):Promise<AssignmentStatus | null> {
        const sql = 'SELECT status FROM assignments WHERE id=?';
        const rows = await db.query<(RowDataPacket & { status: AssignmentStatus })[]>(sql, [id]);
        return rows[0]?.status || null;
    }

    // get assignment file info 
    async getFileInfo(id: string): Promise<AssignmentFileInfo | null> {
        const sql = `
            SELECT file_url, file_public_id, file_name, file_size
            FROM assignments
            WHERE id=? AND file_url IS NOT NULL
        `;

        const rows = await db.query<(AssignmentFileInfo & RowDataPacket)[]>(sql, [id]);
        return rows[0] || null;
    }

    // check if assignment has file
    async hasFile(id: string): Promise<boolean> {
        const sql = 'SELECT 1 FROM assignments WHERE id=? AND file_url IS NOT NULL LIMIT 1';
        const rows = await db.query<RowDataPacket[]>(sql, [id]);
        return rows.length > 0;
    }

    // ---------------- STATISTICS ------------------

    // get teacher's assignment statistics
    async getTeacherStats(teacherid: string): Promise<{
        total: number;
        draft: number;
        published: number;
        closed: number;
    }> {

        const sql = `
            SELECT
              COUNT(*) as total,
              SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
              SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
              SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed
            FROM assignments
            WHERE teacher_id =?
        `;

        const rows = await db.query<(RowDataPacket & {
            total: number;
            draft: number;
            published: number;
            closed: number;
        })[]>(sql, [teacherid]);

        return {
            total: Number(rows[0].total) || 0,
            draft: Number(rows[0].draft) || 0,
            published: Number(rows[0].published) || 0,
            closed: Number(rows[0].closed) || 0,
        };
    }

    // count assignment by status
    async countByStatus(status: AssignmentStatus): Promise<number> {
       return this.count(' WHERE status =?', [status]);
    }
};

export const assignmentRepository = new AssignmentRepository();