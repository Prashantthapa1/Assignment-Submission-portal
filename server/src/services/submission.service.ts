
// import { emailQueue } from "@/jobs/queues/email.queue";
import { assignmentRepository } from "@/repositories/assignment.repository";
import axios from "axios";
import { Readable } from "stream";
import { submissionRepository } from "@/repositories/submission.repository";
import { PaginatedResult } from "@/types/common.types";
import { UserRole } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { deleteSubmissionFile, uploadSubmissionFile, getFileExtension } from "@/utils/cloudinary.utils";
import { getDeadlineInfo } from "@/utils/date.utils";
import { 
  AssignmentSubmissionStats,
  StudentAttemptInfo,
    SubmissionFilters,
    SubmissionStatus, 
    SubmissionSummary, 
    SubmissionWithDetails,
    SubmissionWithStudent
} from "@/types/submission.types";

class SubmissionService {

    createSubmission = async (
        assignment_id: string,
        student_id: string,
        file: Express.Multer.File,
        content?: string        
    ): Promise<SubmissionWithDetails> => {
      const assignment = await assignmentRepository.getAssignmentById(assignment_id);
      if(!assignment) {
        throw ApiError.notFound("Assignment not found");
      }   

      if(assignment.status !== 'published') {
        throw ApiError.badRequest("You cannot make submission on unpublished assignment");
      }

      const deadllineInfo = getDeadlineInfo(assignment.due_date, assignment.grace_period_days);
      if(deadllineInfo.isClosed) {
        throw ApiError.badRequest("Submission deadline has passed. This assignment is no longer accepting submissions");
      }

      const canSubmitAttempt = await submissionRepository.canSubmit(assignment_id, student_id);
      if(!canSubmitAttempt) {
        throw ApiError.badRequest(
            'You have reached the maximum number of attempts (3) for this assignment.'
        );
      };

      const status: SubmissionStatus = deadllineInfo.isOverDue ? 'late' : 'submitted';

      let uploadResult;
      try {
        uploadResult = await uploadSubmissionFile(file.buffer, file.originalname);
      } catch (err) {
        console.log("Failed to upload submission file: ", err);
        throw ApiError.internal("Failed to upload submission file");
      }

      let submission;
      try {
         submission = await submissionRepository.createSubmission(
            assignment_id,
            student_id,
            status,
            {
                file_name: uploadResult.file_name,
                file_public_id: uploadResult.file_public_id,
                file_size: uploadResult.file_size,
                file_url: uploadResult.file_url
            },
            content
        );
      } catch (err: any) {
        await deleteSubmissionFile(uploadResult.file_public_id);

        if(err.message === "Maximum attempts reached") {
            throw ApiError.badRequest("Maximum attempts reached (3)");
        }
        throw err;
      }

      const submissionWithDetails = await submissionRepository.findByIdWithDetails(submission.id);
      if(!submissionWithDetails) {
          throw ApiError.internal("Failed to retrieve submission details");
      }

      // await emailQueue.add('submission_received', {
      //   type: 'submission_received',
      //   to: submissionWithDetails.student_email,
      //   name: submissionWithDetails.student_name,
      //   payload: {
      //     assignmentTitle: submissionWithDetails.assignment_title,
      //     attemptNumber: submissionWithDetails.attempt_number,
      //     submittedAt: new Date(submissionWithDetails.created_at).toLocaleString()
      //   }
      // });

      return submissionWithDetails;
    }

    getSubmissionById = async (
      submission_id: string,
      user_id: string,
      user_role: UserRole
    ): Promise<SubmissionWithDetails> => {
      const submission = await submissionRepository.findByIdWithDetails(submission_id);
      if(!submission) {
        throw ApiError.notFound("Submission not found");
      }

      await this.checkAllowedAccess(submission, user_id, user_role);

      return submission;
    }

    getAssignmentSubmissions = async(
        assignment_id: string,
        user_id: string,
        user_role: UserRole,
        filters: SubmissionFilters
    ): Promise<PaginatedResult<SubmissionSummary>> => {
        const assignment = await assignmentRepository.findById(assignment_id);
        if(!assignment) {
            throw ApiError.notFound("Assignment not found");
        }

        // Students can only see their own submissions (max 3)
        if(user_role === 'student') {
             // Override filters to ensure security
             const studentFilters: SubmissionFilters = {
                 ...filters,
                 student_id: user_id,
                 limit: 10 
             };
             
             return submissionRepository.getAssignmentSubmissions(assignment_id, studentFilters);
        }

        // Teachers can only see submissions for their own assignments
        if(user_role === 'teacher' && user_id !== assignment.teacher_id){
            throw ApiError.forbidden("You can only view submissions for your own assignments");
        }

        // Admin and teachers (for their assignments) can see all submissions with pagination
        return submissionRepository.getAssignmentSubmissions(assignment_id, filters);
    }

    getAttemptInfo = async (
      assignment_id: string,
      student_id: string
    ): Promise<StudentAttemptInfo & ({ can_submit_now: boolean })> => {
        const assignment = await assignmentRepository.findById(assignment_id);
        if(!assignment){
          throw ApiError.notFound("Assignment not found");
        }

        const attempt_info = await submissionRepository.getAttemptInfo(assignment_id, student_id);
        const deadline_info = getDeadlineInfo(assignment.due_date, assignment.grace_period_days);

        const canSubmitNow = attempt_info.can_submit && deadline_info.canSubmit && assignment.status === 'published';
        
        console.log(`[SubmissionCheck] AssignID: ${assignment_id}, StudentID: ${student_id}, Status: ${assignment.status}, CanSubmitRepo: ${attempt_info.can_submit}, DeadlineCanSubmit: ${deadline_info.canSubmit} (Due: ${assignment.due_date}, Grace: ${assignment.grace_period_days}), Result: ${canSubmitNow}`);

        return {
          ...attempt_info,
          can_submit_now: canSubmitNow,
        };
    }

    getFinalSubmissionsForGrading = async (
      assignment_id: string,
      user_id: string,
      user_role: UserRole
    ): Promise<SubmissionWithStudent[]> => {
      const assignment = await assignmentRepository.findById(assignment_id);
      if(!assignment) throw ApiError.notFound("Assignment not found");

      if(user_role === 'student') {
        throw ApiError.forbidden("Student cannot view all the submissions");
      }

      if(user_role === 'teacher' && assignment.teacher_id !== user_id)  {
        throw ApiError.forbidden("You can only view your own assignment's submissions");
      }

      return await submissionRepository.getFinalSubmissionsForGrading(assignment_id);
    }

    getAssignmentStats = async (
      assignment_id: string,
      user_id: string,
      user_role: UserRole
    ): Promise<AssignmentSubmissionStats> => {
      const assignment = await assignmentRepository.findById(assignment_id);
      if(!assignment) throw ApiError.notFound("Assignment not found");

      if(user_role === 'student') {
        throw ApiError.forbidden("You don't have permission to view assignment stats");
      }

      if(user_role === 'teacher' && assignment.teacher_id !== user_id) {
        throw ApiError.forbidden("You can only view your own assignment's statistics");
      }

      return await submissionRepository.getAssignmentStats(assignment_id);
    }
  
    deleteSubmission = async (
      submission_id: string,
      user_id: string,
      user_role: UserRole
    ): Promise<void> => {
      const submission = await submissionRepository.findByIdWithDetails(submission_id);
      if(!submission) {
        throw ApiError.notFound("Submission not found");
      }

      if(submission.is_final) throw ApiError.badRequest("Final submission cannot be deleted");
      await this.checkAllowedAccess(submission, user_id, user_role);
      
      if(!submission.file_public_id) {
        throw ApiError.badRequest("File public id is required for deletion");
      }
      
      const deleted = await submissionRepository.deleteSubmission(submission_id);
      if(!deleted) {
        throw ApiError.internal("Failed to delete submission");
      }

      try {
        await deleteSubmissionFile(submission.file_public_id);
      } catch (err) {
        console.log("Failed to delete submissioin from cloudinary", err);
        throw ApiError.internal("Failed to delete submission file");
      }
    }

    checkAllowedAccess = async (
      submission: SubmissionWithDetails,
      user_id: string,
      user_role: UserRole
    ): Promise<void> => {
      if(user_role === 'admin') {
        return;
      }

      if(user_role === 'student') {
        if(submission.student_id !== user_id) {
          throw ApiError.forbidden("You don't have enough access to view this submission");
        }
        return;
      };

      if(user_role === 'teacher') {
        const isOwner = await assignmentRepository.isOwner(submission.assignment_id, user_id);
        if(!isOwner) {
          throw ApiError.forbidden("You can only view submissions for your own assingnments");
        }
        return;
      }
      throw ApiError.forbidden("You don't have access to view submissions");
    }

    downloadSubmissionFile = async (
      submission_id: string,
      user_id: string,
      user_role: string
    ): Promise<{ stream: Readable, filename: string, contentType: string, contentLength?: string, contentEncoding?: string }> => {
      const submission = await submissionRepository.findById(submission_id);
      if(!submission) {
        throw ApiError.notFound("Submission not found");
      }

      if(user_role === 'student' && submission.student_id !== user_id) {
        throw ApiError.forbidden("You cannot download other student's assignment");
      }

      if(user_role === 'teacher') {
        const isOwner = await assignmentRepository.isOwner(submission.assignment_id, user_id);
        if(!isOwner) {
          throw ApiError.forbidden("You can only download assignments submitted to your assignment");
        }
      }

      if (!submission.file_url) {
        throw ApiError.notFound("File not found for this submission");
      }

      try {
          const response = await axios.get(submission.file_url, {
              responseType: "stream",
          });

          return {
              stream: response.data,
              filename: submission.file_name || `submission-${submission_id}`,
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

export const submissionService = new SubmissionService();