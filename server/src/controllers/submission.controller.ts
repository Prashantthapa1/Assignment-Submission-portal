import { submissionService } from "@/services/submission.service";
import { SubmissionFilters } from "@/types/submission.types";
import { UserRole } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { ApiResponse } from "@/utils/ApiResponse";
import { asyncHandler } from "@/utils/asyncHandler";
import { Request, Response } from "express";

class SubmissionController {

    submit = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const assignment_id = req.params.id;
        const student_id = req.user!.id;
        const content = req.body;
        const file = req.file;

        if(!file) {
            throw ApiError.badRequest("File is required");
        }

        const submission = await submissionService.createSubmission(
            assignment_id,
            student_id,
            file,
            content || undefined,
        );

        res.status(201).json(
            ApiResponse.created(
                { submission },
                submission.status === 'late' 
                ? 'Assignment submitted successfully (late submission)'
                : 'Assignment submitted successfully'
            ),
        );
    });

    getAssignmentSubmissions = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const assignment_id = req.params.id;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;
        const filters: SubmissionFilters = req.query as unknown as SubmissionFilters;

        const submissions = await submissionService.getAssignmentSubmissions(
            assignment_id,
            user_id,
            user_role,
            filters
        );

        res.status(200).json(
            ApiResponse.success(
                { submissions },
                "Assingment's submissions retrieved successfully",
            ),
        );
    });

    getSubmissionById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const submission_id = req.params.id;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        const submission = await submissionService.getSubmissionById(
            submission_id,
            user_id,
            user_role
        );

        res.status(200).json(
            ApiResponse.success(
                { submission },
                "Submission retrieved successfully",
            ),
        );
    });

    getAttemptInfo = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const assignment_id = req.params.id;
        const student_id = req.user!.id;

        const attempt_info = await submissionService.getAttemptInfo(
            assignment_id,
            student_id
        );

        res.status(200).json(
            ApiResponse.success(
                { attempt_info },
                "Attempt info retireved successfully",
            ),
        );
    });

    getAssignmentStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const assignment_id = req.params.id;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        const stats = await submissionService.getAssignmentStats(
            assignment_id,
            user_id,
            user_role
        );

        res.status(200).json(
            ApiResponse.success(
                {stats},
                "Assignment statistics retireved successfully",
            ),
        );
    });

    getFinalSubmissionsForGrading = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const assignmen_id = req.params.id;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        const submissions = await submissionService.getFinalSubmissionsForGrading(
            assignmen_id,
            user_id,
            user_role
        );

        res.status(200).json(
            ApiResponse.success(
                [ submissions ],
                "Final submissions retrieved successfully",
            ),
        );
    });

    downloadFile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const submission_id = req.params.id;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        const { stream, filename, contentType, contentLength, contentEncoding } = await submissionService.downloadSubmissionFile(
            submission_id,
            user_id,
            user_role
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${filename}"`
        );

        if (contentType) {
            res.setHeader("Content-Type", contentType);
        }

        if (contentLength) {
            res.setHeader("Content-Length", contentLength);
        }

        if (contentEncoding) {
            res.setHeader("Content-Encoding", contentEncoding);
        }

        stream.pipe(res);
    });

    deleteSubmission = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const submission_id = req.params.id;
        const user_id = req.user!.id;
        const user_role = req.user!.role;

        await submissionService.deleteSubmission(submission_id, user_id, user_role);

        res.status(200).json(
            ApiResponse.success(
                "Submission deleted successfully",
            ),
        );
    });

}; 

export const submissionController = new SubmissionController();