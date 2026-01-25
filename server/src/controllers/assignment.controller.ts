import { assignmentService } from "@/services/assignment.service";
import { AssignmentFilters, UpdateAsssignmentDTO } from "@/types/assignments.types";
import { User, UserRole } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";
import { ApiResponse } from "@/utils/ApiResponse";
import { asyncHandler } from "@/utils/asyncHandler";
import { Request, Response } from "express";

class AssignmentController {
    create = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data = req.body;
        const teacher_id = req.user!.id;
        const file = req.file;

        const assignment = await assignmentService.createAssignment(
            teacher_id,
            data,
            file
        );

        res.status(201).json(
            ApiResponse.created(
                { assignment }, 
                "Assignment created successfully"
            ),
        );
    });

    uploadFile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;
        const file = req.file;

        if(!file) throw ApiError.badRequest('File is required');

        const uploaded =await assignmentService.uploadFile(
            id, 
            user_id,
            user_role,
            file
        );   

        res.status(200).json(
            ApiResponse.success( 
                {uploaded},
                'File uploaded successfully'
            ),
        );
    });

    publishGrades = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const assignment_id = req.params.id;
        const user_id = req.user!.id;
        const user_role = req.user!.role;

        await assignmentService.publishGrades(
            assignment_id,
            user_id,
            user_role
        );

        res.status(200).json(
            ApiResponse.success(
                null,
                "Grades published successfully"
            )
        );
    });

    findAssignmentById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        const assignment = await assignmentService.findAssignmentById(
            id, 
            user_id, 
            user_role
        );

        res.status(200).json(
            ApiResponse.success( 
                { assignment }, 
                "Assignment retireved successfully"
            )
        );
    });

    findAllAssignments = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const id = req.user!.id;
        const user_role = req.user!.role;
        const filters:AssignmentFilters = req.query as unknown as AssignmentFilters;

        const result = await assignmentService.getAllAssignments(id, user_role, filters);

        res.status(200).json(
            ApiResponse.success({
                assignments: result.data,
                pagination: result.pagination
            }),
        );
    });

    getMyStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const teacher_id = req.user!.id;
        
        const stats = await assignmentService.getMyStats(teacher_id);

        res.status(200).json(
            ApiResponse.success(
                { stats },
                "Stats retrieved successfully"
            ),
        );
    });

    publishAssignment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        const assignment = await assignmentService.publishAssignment(
            id, 
            user_id, 
            user_role
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'Assignment published successfully'
            )
        );
    });

    closeAssignment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        const assignment = await assignmentService.closeAssignment(
            id, 
            user_id, 
            user_role
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'Assignment closed successfully'
            )
        );
    });

    reopenAssignment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        const assignment = await assignmentService.reopenAssignment(
            id, 
            user_id, 
            user_role
        );

        res.status(200).json(
            ApiResponse.success(
                { assignment },
                'Assignment reopened successfully'
            )
        );
    });

    // update
    updateAssignment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;
        const data: UpdateAsssignmentDTO = req.body;

        const assignment = await assignmentService.updateAssignment(id, user_id, user_role, data);
        
        res.status(200).json(
            ApiResponse.success(
                { assignment },
                "Assignment updated successfully"
            )
        );
    });


    // delete assignment
    deleteAssignment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        await assignmentService.deleteAssignment(id, user_id, user_role);

        res.status(200).json(
            ApiResponse.success(
                null,
                "Assignment deleted successfully"
            ),
        );
    });

    removeFile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const user_id = req.user!.id;
        const user_role = req.user!.role as UserRole;

        await assignmentService.removeFile(id, user_id, user_role);

        res.status(200).json(
            ApiResponse.success(
                null,
                "File removed successfully"
            ),
        );
    });

    downloadFile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;

        const { stream, filename, contentType, contentLength, contentEncoding } = await assignmentService.downloadAssignmentFile(id);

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


};

export const assignmentController = new AssignmentController();