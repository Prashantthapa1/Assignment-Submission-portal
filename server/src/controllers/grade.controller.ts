import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { UserRole } from "@/types/user.types";
import { CreateGradeDTO } from "@/types/grade.types";
import { gradeService } from "@/services/grade.service";
import { ApiResponse } from "@/utils/ApiResponse";

class GradeController {
    submitGrade = asyncHandler(async(req: Request, res: Response): Promise<void> => {
        const submission_id = req.params.id;
        const teacher_id = req.user!.id;
        const user_role = req.user!.role as UserRole;
        const data: CreateGradeDTO = req.body;

        const grade = await gradeService.gradeSubmission(
            submission_id,
            teacher_id,
            user_role,
            data
        );

        res.status(200).json(
            ApiResponse.success(
                grade,
                "Submission graded successfully"
            ),
        );
    });

    getGradeBySubmissionId = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const submission_id = req.params.id;
        const requester_id = req.user!.id;
        const requester_role = req.user!.role as UserRole;

        const grade = await gradeService.getGradeBySubmissionId(
            submission_id,
            requester_id,
            requester_role
        );

        res.status(200).json(
            ApiResponse.success(
               grade,
               "Grade retrieved successfully" 
            )
        )
    });

    getMyGrades = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const student_id = req.user!.id;
        const requester_id = req.user!.id;
        const requester_role = req.user!.role as UserRole;
        
        const grades = await gradeService.getStudentGrades(
            student_id,
            requester_id,
            requester_role
        );

        res.status(200).json(
            ApiResponse.success(
                grades, 
                "Grades retrieved successfully",
            ),
        );
    });

    getStudentGrades = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const student_id = req.params.id;
        const requester_id = req.user!.id;
        const requester_role = req.user!.role as UserRole;
        
        const grades = await gradeService.getStudentGrades(
            student_id,
            requester_id,
            requester_role
        );

        res.status(200).json(
            ApiResponse.success(
                grades, 
                "Student grades retrieved successfully",
            ),
        );
    });

    updateGrade = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const submission_id = req.params.id;
        const teacher_id = req.user!.id;
        const user_role = req.user!.role as UserRole;
        const data: CreateGradeDTO = req.body;

        const grade = await gradeService.updateGrade(
            submission_id,
            teacher_id,
            user_role,
            data
        );

        res.status(200).json(
            ApiResponse.success(
                grade,
                "Grade updated successfully"
            ),
        );
    });
}

export const gradeController = new GradeController();