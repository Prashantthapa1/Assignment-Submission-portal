import { assignmentRepository } from "@/repositories/assignment.repository";
import { AssignmentFilters, AssignmentSummary, AssignmentWithTeacher, CreateAssignmentDTO, TeacherStats, UpdateAsssignmentDTO } from "@/types/assignments.types";
import { PaginatedResult } from "@/types/common.types";
import { UserRole } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { deleteAssignmentFile, uploadAssignmentFile } from "@/utils/cloudinary.utils";
import { isDateInFuture } from "@/utils/date.utils";
import { submissionRepository } from "@/repositories/submission.repository";
import axios from "axios";
import { Readable } from "stream";
// import { emailQueue } from "@/jobs/queues/email.queue";
import { authRepository } from "@/repositories/authRepository";
import { redisService } from "@/services/redis.services";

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
        
        await redisService.del(`assignment:${assignment_id}`);
        return result;
    }

    findAssignmentById = async (
        assignment_id: string,
        user_id: string,
        user_role: string,
    ): Promise<AssignmentWithTeacher> => {
        const cacheKey = `assignment:${assignment_id}`;
        let assignment: AssignmentWithTeacher | null = await redisService.get<AssignmentWithTeacher>(cacheKey);

        if(!assignment){
            assignment = await assignmentRepository.getAssignmentWithTeacher(assignment_id);
            if(assignment) {
                await redisService.set(cacheKey, assignment, 600); // 10 minutes
            }
        }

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
        const cacheKey = `teacher:stats:${teacher_id}`;
        const cached = await redisService.get<TeacherStats>(cacheKey);
        if(cached) return cached;

        const stats = await assignmentRepository.getMyStats(teacher_id);
        await redisService.set(cacheKey, stats, 60); // 1 minute cache
        return stats;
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
        await redisService.del(`assignment:${assignment_id}`);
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

        await redisService.del(`assignment:${assignment_id}`);

        try {
            const students = await authRepository.findAllStudents();
            // students.forEach(student => {
            //     emailQueue.add('assignment_published', {
            //         type: 'assignment_published',
            //         to: student.email,
            //         name: student.name,
            //         payload: {
            //             assignment_id: updatedAssignment.id,
            //             assignment_title: updatedAssignment.title,
            //             due_date: new Date(updatedAssignment.due_date).toLocaleDateString()
            //         }
            //     });
            // });
        } catch (error) {
            console.error("Failed to queue assignment published emails", error);
            // Don't throw error here, as assignment is already published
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
        await redisService.del(`assignment:${assignment_id}`);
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
        await redisService.del(`assignment:${assignment_id}`);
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
        await redisService.del(`assignment:${assignment_id}`);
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

        await redisService.del(`assignment:${assignment_id}`);
        return updated;
    }

    publishGrades = async (
        assignment_id: string,
        user_id: string,
        user_role: UserRole
    ): Promise<void> => {
        const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }

        if(assignment.grades_published) {
            throw ApiError.badRequest("Grades are already published for this assignment");
        }

        if(assignment.status !== 'closed') {
            throw ApiError.badRequest("You cannot publish grades for an assignment that is not closed");
        }

        await this.checkPermission(user_id, assignment_id, user_role);

        const stats = await submissionRepository.getAssignmentStats(assignment_id);
        if(stats.submitted_count !== stats.graded_count) {
             throw ApiError.badRequest("All final submissions must be graded before publishing grades");
        }

        const isPublished = await assignmentRepository.publishGrades(assignment_id);
        if(!isPublished) {
            throw ApiError.internal("Failed to publish grades");
        }

        await redisService.del(`assignment:${assignment_id}`);

        try {
            const students = await submissionRepository.getDistinctStudentsForAssignment(assignment_id);
            // students.forEach(student => {
            //      emailQueue.add('grades_published', {
            //         type: 'grades_published',
            //         to: student.email,
            //         name: student.name,
            //         payload: {
            //             assignmentTitle: assignment.title,
            //             assignmentId: assignment.id
            //         }
            //     });
            // });
        } catch (error) {
           console.error("Failed to queue grades published emails", error);
        }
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

    downloadAssignmentFile = async (assignment_id: string): Promise<{ stream: Readable, filename: string, contentType: string, contentLength?: string, contentEncoding?: string }> => {
        const assignment = await assignmentRepository.getAssignmentById(assignment_id);
        
        if (!assignment || !assignment.file_url) {
            throw ApiError.notFound("File not found for this assignment");
        }

        const cloudinaryUrl = assignment.file_url;
        const filename = assignment.file_name || `assignment-${assignment_id}.pdf`;

        try {
            const response = await axios.get(cloudinaryUrl, {
                responseType: "stream",
            });

            return {
                stream: response.data,
                filename: filename,
                contentType: response.headers["content-type"],
                contentLength: response.headers["content-length"],
                contentEncoding: response.headers["content-encoding"]
            };
        } catch (error) {
            console.error('Download stream error:', error);
            throw ApiError.internal("Failed to retrieve file from storage");
        }
    }
};

export const assignmentService = new AssignmentService();