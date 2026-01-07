import { assignmentService } from "@/services/assignment.service";
import { ApiResponse } from "@/utils/ApiResponse";
import { asyncHandler } from "@/utils/asyncHandler";
import { CreateAssignmentDTO, UpdateAssignmentDTO } from "@/types/assignments.types";
import { Request, Response } from "express";
import { UserRole } from "@/types/user.types";
import { listAssignmentsQuery } from "@/validators/assignment.validator";
import { ApiError } from "@/utils/ApiError";



class AssignmentController {

    // create new assignment
    create = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const teaceherId = req.user!.id;
        const data: CreateAssignmentDTO = req.body;
        const file = req.file;

        const assignment = await assignmentService.createAssignment(
            teaceherId,
            data,
            file
        );

        res.status(201).json(
            ApiResponse.created(
                { assignment },
                "Assignment created successfully"
            )
        );
    });

    // get all assignments
    getAll = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;
        const filters: listAssignmentsQuery = req.query as unknown as listAssignmentsQuery;

        const result = await assignmentService.getAssignments(
            filters,
            userId,
            userRole
        );

        res.status(200).json(
            ApiResponse.success(
                {
                    assignments: result.data,
                    pagination: result.pagination 
                },
                'Assignments retrieved successfully'
            )
        );
    });

    // get assignment by Id
    getAssignmentById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;

        const assignment = await assignmentService.getAssignmentById(
            id,
            userId,
            userRole
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'Assignment retrieved successfully'
            )
        );
    });

    // get teacher's assignment 
    getMyAssignments = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const teacherId = req.user!.id;
        const filters: listAssignmentsQuery = req.query as unknown as listAssignmentsQuery;

        const result = await assignmentService.getMyAssignments(teacherId, filters);

        res.status(200).json(
            ApiResponse.success(
                {
                    assignments: result.data,
                    pagination: result.pagination 
                }
            )
        );
    });

    // get assignment statistics
    getMyStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const teacherId = req.user!.id;

        const stats = await assignmentService.getMyStats(teacherId);

        res.status(200).json(
            ApiResponse.success(
                { stats },
                "Assignment statistics retrieved successfully"
            )
        );
    });

    // update assignment
    update = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;
        const data: UpdateAssignmentDTO = req.body;

        const assignment = await assignmentService.updateAssignment(
            id, 
            data,
            userId,
            userRole
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'Assignment updated successfully'
            )
        );
    });

    // upload file 
    uploadFile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;
        const file = req.file;

        if(!file) {
            throw ApiError.badRequest('File is required');
        }

        const assignment = await assignmentService.uploadFile(
            id,
            file,
            userId,
            userRole
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'File uploaded successfully'
            )
        );
    });

    // delete file 
    deleteFile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;

        const assignment = await assignmentService.deleteFile(
            id, 
            userId,
            userRole
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'File deleted successfully'
            )
        );
    });

    // ----------------- STATUS CHANGE ------------

    // publish assignment
    publish = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;

        const assignment = await assignmentService.publishAssignment(
            id, 
            userId,
            userRole
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment }, 
                "Assignment published successfully"
            )
        );
    });

    close = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;

        const assignment = await assignmentService.closeAssignment(
            id,
            userId,
            userRole
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'Assignment closed successfully'
            )
        );
    });

    // reopen assignment back to draft
    reopen = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;

        const assignment = await assignmentService.reopenAssignment(
            id, 
            userId,
            userRole
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'Assignment reopened successfully'
            )
        );
    });

    // delete assingment
    deleteAssignment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role as UserRole;

        await assignmentService.deleteAssignment(id, userId, userRole);

        res.status(200).json(
            ApiResponse.success(
                null, "Assignment deleted successfully"
            )
        );
    });
}

export const assignmentContorller = new AssignmentController();