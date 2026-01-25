import { assignmentRepository } from "@/repositories/assignment.repository";
import { gradeRepositoy } from "@/repositories/grade.repository";
import { submissionRepository } from "@/repositories/submission.repository";
import { CreateGradeDTO, Grade } from "@/types/grade.types";
import { UserRole } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";

const LATE_PENALTY_CAP_PERCENTAGE = 0.60;

class GradeService {

    async gradeSubmission (
        submission_id: string,
        teacher_id: string,
        user_role: UserRole,
        data: CreateGradeDTO
    ): Promise<any> {
         const submission = await submissionRepository.findById(submission_id);
         if(!submission) {
            throw ApiError.notFound('Submission not found');
         }

         const assignment = await assignmentRepository.getAssignmentById(submission.assignment_id);
         if(!assignment) {
            throw ApiError.notFound('Assignmet not found');
         }

         if(user_role === 'teacher') {
            const isOwner = await assignmentRepository.isOwner(assignment.id, teacher_id);
            if(!isOwner) {
                throw ApiError.forbidden('You can only grade submission for your own assignments');
            }
         }

         let final_score = data.score;
         let potential_score = null;

         if(data.score > assignment.max_score) {
            throw ApiError.badRequest(`Score cannot exceed max score of ${assignment.max_score}`);
         }

         if(submission.status === 'late') {
            const max_allowed_score  = assignment.max_score * LATE_PENALTY_CAP_PERCENTAGE;

            potential_score = data.score;

            if(data.score > max_allowed_score){
                final_score = max_allowed_score;
            }
         }

         const grade = await gradeRepositoy.save(submission_id, teacher_id, {
            score: final_score,
            potential_score: potential_score,
            feedback: data.feedback
         })

         return grade;
    }

    async getStudentGrades(
        student_id: string,
        requester_id: string,
        requester_role: UserRole
    ): Promise<any> {
        // Students can only see their own grades
        if (requester_role === 'student' && student_id !== requester_id) {
            throw ApiError.forbidden('Students can only view their own grades');
        }

        let includeUnpublished = false;
        let teacherFilter: string | undefined;

        if (requester_role === 'admin') {
            // Admin can see all grades (published or not)
            includeUnpublished = true;
        } else if (requester_role === 'teacher') {
            // Teacher can see unpublished grades but only for their own assignments
            includeUnpublished = true;
            teacherFilter = requester_id;
        }
        // Students: includeUnpublished = false, teacherFilter = undefined

        return gradeRepositoy.findByStudentId(student_id, includeUnpublished, teacherFilter);
    }

    async getGradeBySubmissionId(
        submission_id: string,
        requester_id: string,
        requester_role: UserRole
    ): Promise<Grade | null> {
        const submission = await submissionRepository.findById(submission_id);
        if (!submission) {
            throw ApiError.notFound('Submission not found');
        }

        // Check if user has permission to view this grade
        if (requester_role === 'student') {
            if (submission.student_id !== requester_id) {
                throw ApiError.forbidden('Students can only view their own grades');
            }
            
            // Check if grades are published for students
            const assignment = await assignmentRepository.getAssignmentById(submission.assignment_id);
            if (!assignment?.grades_published) {
                return null; // Grade exists but not published yet
            }
        } else if (requester_role === 'teacher') {
            const isOwner = await assignmentRepository.isOwner(submission.assignment_id, requester_id);
            if (!isOwner) {
                throw ApiError.forbidden('Teachers can only view grades for their own assignments');
            }
        }

        return gradeRepositoy.findBySubmissionId(submission_id);
    }

    async updateGrade(
        submission_id: string,
        teacher_id: string,
        user_role: UserRole,
        data: CreateGradeDTO
    ): Promise<Grade> {
        const submission = await submissionRepository.findById(submission_id);
        if (!submission) {
            throw ApiError.notFound('Submission not found');
        }

        const assignment = await assignmentRepository.getAssignmentById(submission.assignment_id);
        if (!assignment) {
            throw ApiError.notFound('Assignment not found');
        }

        if (user_role === 'teacher') {
            const isOwner = await assignmentRepository.isOwner(assignment.id, teacher_id);
            if (!isOwner) {
                throw ApiError.forbidden('You can only update grades for your own assignments');
            }
        }

        // Check if grade exists
        const existingGrade = await gradeRepositoy.findBySubmissionId(submission_id);
        if (!existingGrade) {
            throw ApiError.notFound('Grade not found for this submission');
        }

        if (data.score && data.score > assignment.max_score) {
            throw ApiError.badRequest(`Score cannot exceed max score of ${assignment.max_score}`);
        }

        let final_score = data.score || existingGrade.score;
        let potential_score = existingGrade.potential_score;

        if (submission.status === 'late' && data.score) {
            const max_allowed_score = assignment.max_score * LATE_PENALTY_CAP_PERCENTAGE;
            potential_score = data.score;

            if (data.score > max_allowed_score) {
                final_score = max_allowed_score;
            }
        }

        const updatedGrade = await gradeRepositoy.update(submission_id, teacher_id, {
            score: final_score,
            potential_score: potential_score,
            feedback: data.feedback !== undefined ? data.feedback : existingGrade.feedback
        });

        return updatedGrade;
    }

};

export const gradeService = new GradeService();