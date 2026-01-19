import { assignmentRepository } from "@/repositories/assignment.repository";
import { AssignmentFilters, AssignmentSummary, AssignmentWithTeacher, CreateAssignmentDTO, TeacherStats, UpdateAsssignmentDTO } from "@/types/assignments.types";
import { PaginatedResult } from "@/types/common.types";
import { UserRole } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { deleteAssignmentFile, getDownloadUrl, uploadAssignmentFile } from "@/utils/cloudinary.utils";
import { isDateInFuture } from "@/utils/date.utils";

class AssignmentService {

    createAssignment = async (
        teacher_id: string, 
        data: CreateAssignmentDTO,
        file?: Express.Multer.File
    ): Promise<AssignmentWithTeacher> => {
        
        if(!isDateInFuture(data.due_date)) {
            throw ApiError.badRequest("Due date must be in the future");
        }

        const assignment = await assignmentRepository.create(teacher_id, data);

        if(file) {
            try {
                const uploadResult = await uploadAssignmentFile(file.buffer, file.originalname);

                await assignmentRepository.updateFile(assignment?.id, {
                    file_name: uploadResult.file_name,
                    file_public_id: uploadResult.file_public_id,
                    file_size: uploadResult.file_size,
                    file_url: uploadResult.file_url
                });
            } catch (err) {
                console.error("Error uploading file: ", err);
                throw ApiError.internal("Failed to upload file");
            }
        }

        const result = await assignmentRepository.getAssignmentWithTeacher(assignment.id);
        if(!result) {
            throw ApiError.internal("Failed to retrieve created assignment");
        }        

        return result;
    };  
    
    uploadFile = async (
        assignment_id: string, 
        user_id: string,
        userRole: string,
        file: Express.Multer.File
    ):Promise<AssignmentWithTeacher> => {

        const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        } 

        await this.checkPermission(user_id, assignment_id, userRole);

        if(assignment.status === 'closed') {
            throw ApiError.badRequest("Cannot modify a closed assignment");
        };

        if(assignment.file_public_id) {
            await deleteAssignmentFile(assignment.file_public_id);
        }

        const uploadResult = await uploadAssignmentFile(file.buffer, file.originalname);

        await assignmentRepository.updateFile(assignment_id, {
            file_name: uploadResult.file_name,
            file_public_id: uploadResult.file_public_id,
            file_size: uploadResult.file_size,
            file_url: uploadResult.file_url
        });

        const result = await assignmentRepository.getAssignmentWithTeacher(assignment_id);
        if(!result) throw ApiError.internal("Failed to upload file");
        
        return result;
    }

    findAssignmentById = async (
        assignment_id: string,
        user_id: string,
        user_role: string,
    ): Promise<AssignmentWithTeacher> => {
        const assignment = await assignmentRepository.getAssignmentWithTeacher(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment with given id not found");
        }

        // student
        if(user_role === 'student' && assignment.status !== 'published') {
            throw ApiError.forbidden("You don't have permission to view this assignment");
        }

        // teacher
        if(user_role === 'teacher' && user_id !== assignment.teacher_id) {
            throw ApiError.forbidden("You don't have permission to view this assignment");
        }   

        // admin
        return assignment;
    }

    getAllAssignments = async (
        user_id: string,
        user_role: UserRole,
        filters: AssignmentFilters
    ): Promise<PaginatedResult<AssignmentSummary>> => {
        if(user_role === 'student') {
            return await assignmentRepository.findPublished('published', filters);
        }

        if(user_role === 'teacher') {
            return await assignmentRepository.getAssignmentByTeacherId(user_id, filters);
        }

        return await assignmentRepository.getAllAssignments(filters);
    }

    getMyStats = async (
        teacher_id: string
    ): Promise<TeacherStats> => {
        return await assignmentRepository.getMyStats(teacher_id);
    }

    updateAssignment = async (
        assignment_id: string,
        user_id: string,
        user_role: UserRole,
        data: UpdateAsssignmentDTO
    ): Promise<AssignmentWithTeacher> => {
        const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }

        await this.checkPermission(user_id, assignment_id, user_role);

        if(!isDateInFuture(assignment.due_date)) {
            throw ApiError.badRequest("Due date must be in the future");
        }

        if(data.due_date && !isDateInFuture(data.due_date)) {
            throw ApiError.badRequest("Due date must be in the future");
        }

        const updated = await assignmentRepository.updateAssignment(assignment_id, data);
        if(!updated) {
            throw ApiError.internal("Failed to update assignment");
        }

        const updatedAssignment = await assignmentRepository.getAssignmentWithTeacher(assignment_id);
        if(!updatedAssignment) {
            throw ApiError.internal("Failed to retrieve updated assignment");
        }
        return updatedAssignment;
    }

    publishAssignment = async(
        assignment_id: string,
        user_id: string,
        user_role: string
    ): Promise<AssignmentWithTeacher> => {
        const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }

        await this.checkPermission(user_id, assignment_id, user_role);

        if(assignment.status !== 'draft') {
            throw ApiError.badRequest(`Cannot publish assignment with status ${assignment.status}. Only draft assignment can be published`);
        }

        if(!isDateInFuture(assignment.due_date)) {
            throw ApiError.badRequest('Due date must be in future');
        }

        const published = await assignmentRepository.updateAssignmentStatus(assignment_id, 'published');
        if(!published) {
            throw ApiError.internal("Failed to publish assignment");
        }

        const updatedAssignment = await assignmentRepository.getAssignmentWithTeacher(assignment_id);
        if(!updatedAssignment) {
            throw ApiError.internal("Failed to retrieve update assignment");
        }
        return updatedAssignment;
    };

    closeAssignment = async(
        assignment_id: string,
        user_id: string,
        user_role: string
    ): Promise<AssignmentWithTeacher> => {
       const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }

        await this.checkPermission(user_id, assignment_id, user_role);

        if(assignment.status !== 'published') {
            throw ApiError.badRequest(`Cannot update assignment with status ${assignment.status}. Only published assignment can be closed`);
        }

        const updateStatus = await assignmentRepository.updateAssignmentStatus(assignment_id, 'closed');
        if(!updateStatus) throw ApiError.internal("Failed to update close assignment");

        const updated = await assignmentRepository.getAssignmentWithTeacher(assignment_id);
        if(!updated) {
            throw ApiError.internal("Failed to retrieve update assignment");
        }
        return updated;
    }

    reopenAssignment = async(
        assignment_id: string,
        user_id: string,
        user_role: string
    ): Promise<AssignmentWithTeacher> => {
       const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }

        await this.checkPermission(user_id, assignment_id, user_role);

        if(assignment.status !== 'closed') {
            throw ApiError.badRequest(`Cannot update assignment with status ${assignment.status}. Only closed assignment can be reopened`);
        }

        const updateStatus = await assignmentRepository.updateAssignmentStatus(assignment_id, 'draft');
        if(!updateStatus) throw ApiError.internal("Failed to draft assignment");

        const updated = await assignmentRepository.getAssignmentWithTeacher(assignment_id);
        if(!updated) {
            throw ApiError.internal("Failed to retrieve updated assignment");
        }
        return updated;
    }

    // delete assignment
    deleteAssignment = async (
        assignment_id: string,
        user_id: string,
        user_role: string
    ): Promise<boolean> => {
       const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }
        
        await this.checkPermission(user_id, assignment_id, user_role);

        if(assignment.status === 'published'){
            throw ApiError.badRequest(`Published assignment cannot be deleted.`);
        }

        const deleted = await assignmentRepository.delete(assignment_id);
        if(!deleted){
            throw ApiError.internal("Failed to delete assignment");
        }
        return deleted;
    }

    removeFile = async (
        assignment_id: string,
        user_id: string,
        user_role: string
    ):Promise<AssignmentWithTeacher> => {
       const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }
        
        await this.checkPermission(user_id, assignment_id, user_role);

        if(assignment.status === 'published') {
            throw ApiError.badRequest("Published assignment's file cannot be deleted");
        }

        if(!assignment.file_public_id) {
            throw ApiError.notFound("Assignment's file not found");
        }

        await deleteAssignmentFile(assignment.file_public_id);

        const removed = await assignmentRepository.removeFiles(assignment_id);
        if(!removed) {
            throw ApiError.internal("Failed to remove file");
        }

        const updated = await assignmentRepository.getAssignmentWithTeacher(assignment_id);
        if(!updated) {
            throw ApiError.internal("Failed to retrieve updated assignment");
        }

        return updated;
    }

    // helpers
    checkPermission = async (
        user_id: string,
        assignment_id: string,
        user_role: string
    ) =>  {
        if(user_role === 'admin') {
            return;
        };

        if(user_role === 'teacher') {
            const assignment = await assignmentRepository.getAssignmentById(assignment_id);
            if(assignment && assignment.teacher_id !== user_id) {
                throw ApiError.forbidden("You don't have permission to modify this assignment");
            }

            return;
        }
        throw ApiError.forbidden("You don't have permission to modify this assignment");
    }

    getDownloadLink = async (
        assignment_id: string,
    ): Promise<string | null> => {
        const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }

        if(!assignment.file_public_id || !assignment.file_name) {
            return null;
        }

        return await getDownloadUrl(assignment.file_public_id, assignment.file_name);
    }
};

export const assignmentService = new AssignmentService();