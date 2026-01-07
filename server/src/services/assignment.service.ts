import { assignmentRepository } from "@/repositories/assignment.repository";
import { PaginatedResult } from "@/types/common.types";
import { UserRole } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { deleteAssignmentFile, uploadAssignmentFile } from "@/utils/cloudinary.utils";
import { isDateInFuture } from "@/utils/date.utils";
import { 
    Assignment, 
    AssignmentFilters, 
    AssignmentStatus, 
    AssignmentSummary, 
    AssignmentWithTeacher, 
    CreateAssignmentDTO, 
    UpdateAssignmentDTO 
} from "@/types/assignments.types";

class AssignmentService{

    // create new assignment
    async createAssignment(
        teacherId: string,
        data: CreateAssignmentDTO,
        file?: Express.Multer.File
    ): Promise<AssignmentWithTeacher> {
        if(!isDateInFuture(data.due_date)) {
            throw ApiError.badRequest("Due date must be in the future");
        }

        const assignment = await assignmentRepository.create(teacherId, data) as Assignment;

        // upload file if provided 
        if(file) {
            try {
                const uploadResult = await uploadAssignmentFile(
                    file.buffer,
                    file.originalname
                );

                await assignmentRepository.updateFile(assignment?.id, {
                    file_url: uploadResult.url,
                    file_public_id: uploadResult.publicId,
                    file_name: uploadResult.fileName,
                    file_size: uploadResult.fileSize,
                });
            } catch (err) {
                await assignmentRepository.delete(assignment?.id);
                throw err;
            }
        }

        // return assignment with teacher details
        const result = await assignmentRepository.findByIdWithTeacher(assignment.id);
        if(!result) {
            throw ApiError.internal('Failed to retrieve created assignment');
        }

        return result;
    }

    async getAssignmentById(
        assignmentId: string,
        userId: string,
        userRole: UserRole
    ): Promise<AssignmentWithTeacher> {
        const assignment = await assignmentRepository.findByIdWithTeacher(assignmentId);

        if(!assignment) {
            throw ApiError.notFound('Assignment not found');
        }

        // student can only see published assignments
        if(userRole === 'student' && assignment.status !== 'published') {
            throw ApiError.notFound('Assignment not found');
        }

        // Teacher can only see their own draft/closed assignments (or any published)
        if(userRole === 'teacher'){
            const isOwner = assignment.teacher_id === userId;
            if(!isOwner && assignment.status !== 'published'){
                throw ApiError.notFound('Assignment not found');
            }
        }

        // admin can see all assignments
        return assignment;
    }

    async getAssignments (
        filters: AssignmentFilters,
        userId: string,
        userRole: UserRole
    ): Promise<PaginatedResult<AssignmentSummary>> {
        if(userRole === 'student') {
            return assignmentRepository.findPublished(filters);
        }

        // teachers see their own assignments
        if(userRole === 'teacher') {
            return assignmentRepository.findAssignmentByTeacherId(userId, filters);
        }

        return assignmentRepository.findAllAssignments(filters);
    }

    // get teacher's own assignments
    async getMyAssignments (
        teacherId: string,
        filters: Omit<AssignmentFilters, 'teacher_id'>
    ): Promise<PaginatedResult<AssignmentSummary>> {
        return assignmentRepository.findAssignmentByTeacherId(teacherId, filters);
    }

    // get teacher's assignment statistics
    async getMyStats(teacherId: string) {
        return assignmentRepository.getTeacherStats(teacherId);
    }

    // ------------------- UPDATE -----------------------
    async updateAssignment (
        assignmentId: string,
        data: UpdateAssignmentDTO,
        userId: string,
        userRole: UserRole
    ): Promise<AssignmentWithTeacher> {
        const assignment = await assignmentRepository.findAssignmentById(assignmentId);
        if(!assignment) {
            throw ApiError.notFound('Assignment not found');
        }

        await this.checkPermission(assignmentId, userId, userRole);

        // check if assignment can be edited
        if(assignment.status === 'closed')  {
            throw ApiError.badRequest('Cannot edit a closed assignment');
        }

        // validate due date if provided 
        if(data.due_date && !isDateInFuture(data.due_date)) {
            throw ApiError.badRequest('Due date must be in the future');
        }

        // update assignment 
        await assignmentRepository.update(assignmentId, data);
         
        // return updated assignment
        const updated = await assignmentRepository.findByIdWithTeacher(assignmentId);
        if(!updated) {
            throw ApiError.internal('Failed to retrieve updated assignment');
        }

        return updated;
    }

    // upload or replace assignment file
    async uploadFile (
        assignmentId: string,
        file: Express.Multer.File,
        userId: string,
        userRole: UserRole
    ): Promise<AssignmentWithTeacher> {
        const assignment = await assignmentRepository.findAssignmentById(assignmentId);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }

        // check permission
        await this.checkPermission(assignmentId, userId, userRole);

        // check if assignment can be edited
        if(assignment.status === 'closed') {
            throw ApiError.badRequest('Cannot modify a closed assignment');
        }

        // delete old file if exists
        if(assignment.file_public_id) {
            await deleteAssignmentFile(assignment.file_public_id);
        }

        // upload new file
        const uploadResult = await uploadAssignmentFile(file.buffer, file.originalname);

        // update assignment with new file info
        await assignmentRepository.updateFile(assignmentId, {
            file_url: uploadResult.url,
            file_public_id: uploadResult.publicId,
            file_name: uploadResult.fileName,
            file_size: uploadResult.fileSize,
        });

        const updated = await assignmentRepository.findByIdWithTeacher(assignmentId);
        if(!updated) {
            throw ApiError.internal('Failed to retrieve updated assignment');
        }

        return updated;
    }

    // delete assignment file
    async deleteFile (
        assignmentId: string,
        userId: string,
        userRole: UserRole
    ): Promise<AssignmentWithTeacher> {
        const assignment = await assignmentRepository.findAssignmentById(assignmentId);
        if(!assignment) {
            throw ApiError.notFound('Assignment not found');
        }

        await this.checkPermission(assignmentId, userId, userRole);

        if(!assignment.file_public_id) {
            throw ApiError.badRequest('Assignment has no file to delete');
        }

        // delete from cloudinary
        await deleteAssignmentFile(assignment.file_public_id);

        // remove file info from database
        await assignmentRepository.removeFile(assignmentId);

        const updated = await assignmentRepository.findByIdWithTeacher(assignmentId);
        if (!updated) {
            throw ApiError.internal('Failed to retrieve updated assignment');
        }

        return updated;
    }

    // publish assignment
    async publishAssignment(
        assignmentId: string,
        userId: string,
        userRole: UserRole
    ): Promise<AssignmentWithTeacher> {
        // Check assignment exists
        const assignment = await assignmentRepository.findAssignmentById(assignmentId);
        if (!assignment) {
        throw ApiError.notFound('Assignment');
        }

        // Check permission
        await this.checkPermission(assignmentId, userId, userRole);

        // Validate current status
        if (assignment.status !== 'draft') {
        throw ApiError.badRequest(
            `Cannot publish assignment with status '${assignment.status}'. Only draft assignments can be published.`
        );
        }

        // Validate due date is still in future
        if (!isDateInFuture(assignment.due_date)) {
        throw ApiError.badRequest('Cannot publish assignment with past due date');
        }

        // Update status
        await assignmentRepository.updateStatus(assignmentId, 'published');

        // Return updated assignment
        const updated = await assignmentRepository.findByIdWithTeacher(assignmentId);
        if (!updated) {
        throw ApiError.internal('Failed to retrieve updated assignment');
        }

        // TODO: Send notification emails to students

        return updated;
    }

    async closeAssignment(
        assignmentId: string,
        userId: string,
        userRole: UserRole
    ): Promise<AssignmentWithTeacher> {
        // Check assignment exists
        const assignment = await assignmentRepository.findById(assignmentId);
        if (!assignment) {
        throw ApiError.notFound('Assignment');
        }

        // Check permission
        await this.checkPermission(assignmentId, userId, userRole);

        // Validate current status
        if (assignment.status !== 'published') {
        throw ApiError.badRequest(
            `Cannot close assignment with status '${assignment.status}'. Only published assignments can be closed.`
        );
        }

        // Update status
        await assignmentRepository.updateStatus(assignmentId, 'closed');

        // Return updated assignment
        const updated = await assignmentRepository.findByIdWithTeacher(assignmentId);
        if (!updated) {
        throw ApiError.internal('Failed to retrieve updated assignment');
        }

        return updated;
    }

    // reopen assignment
    async reopenAssignment(
        assignmentId: string,
        userId: string,
        userRole: UserRole
    ): Promise<AssignmentWithTeacher> {
        // Check assignment exists
        const assignment = await assignmentRepository.findById(assignmentId);
        if (!assignment) {
        throw ApiError.notFound('Assignment');
        }

        // Check permission
        await this.checkPermission(assignmentId, userId, userRole);

        // Validate current status
        if (assignment.status === 'draft') {
        throw ApiError.badRequest('Assignment is already a draft');
        }

        // Update status
        await assignmentRepository.updateStatus(assignmentId, 'draft');

        // Return updated assignment
        const updated = await assignmentRepository.findByIdWithTeacher(assignmentId);
        if (!updated) {
        throw ApiError.internal('Failed to retrieve updated assignment');
        }

        return updated;
    }

    async deleteAssignment(
        assignmentId: string,
        userId: string,
        userRole: UserRole
    ): Promise<void> {
        // Check assignment exists
        const assignment = await assignmentRepository.findById(assignmentId);
        if (!assignment) {
        throw ApiError.notFound('Assignment');
        }

        // Check permission
        await this.checkPermission(assignmentId, userId, userRole);

        // Check if assignment can be deleted
        // Published assignments with submissions should not be deleted
        if (assignment.status === 'published') {
        throw ApiError.badRequest(
            'Cannot delete a published assignment. Close it first.'
        );
        }

        // Delete file from Cloudinary if exists
        if (assignment.file_public_id) {
        await deleteAssignmentFile(assignment.file_public_id);
        }

        // Delete assignment from database
        // Note: This will cascade delete submissions due to FK constraint
        const deleted = await assignmentRepository.delete(assignmentId);
        if (!deleted) {
        throw ApiError.internal('Failed to delete assignment');
        }
    }

 // ------------------ HELPERS ---------------
    private async checkPermission (
        assignmentId: string,
        userId: string,
        userRole: UserRole
    ): Promise<void> {
        // admin can do anything
        if(userRole === 'admin') return;

        // teachers can only modify their own assignments
        if(userRole === 'teacher') {
            const isOwner = await assignmentRepository.isOwner(assignmentId, userId);
            if(!isOwner) {
                throw ApiError.forbidden('You do not have permission to modify this assignment');
            }
            return;
        }

        throw ApiError.forbidden('You do not have permission to modify assignment');
    }

    //check if user is owner of assignment
    async isOwner(assignmentId: string, userId: string): Promise<boolean> {
        return assignmentRepository.isOwner(assignmentId, userId);
    }

    // get assignment status
    async getStatus(assignmentId: string): Promise<AssignmentStatus | null> {
        return assignmentRepository.getStatus(assignmentId);
    }
}

// export skeleton instance
export const assignmentService = new AssignmentService();