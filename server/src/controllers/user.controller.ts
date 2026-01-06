import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { listUserQuery, updateUserInput } from "@/validators/user.validation";
import { ApiResponse } from "@/utils/ApiResponse";
import { userService } from "@/services/user.service";

class UserController {

    getUserById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        const requestingUserId = (req as any).user.id;
        const requestingUserRole = (req as any).user.role;

        const user = await userService.getUserById(id, requestingUserId, requestingUserRole);
        res.status(200).json(
            ApiResponse.success({ user }, "User retrieved successfully")  
        );
    });

    getUsers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data: listUserQuery = req.query as unknown as listUserQuery;
        const requestingUserRole = (req as any).user.role;
        
        const result = await userService.getUsers(data, requestingUserRole);

        res.setHeader('X-Total-Count', result.pagination.total.toString());
        res.setHeader('X-page', result.pagination.page.toString());
        res.setHeader('X-Per-Page', result.pagination.limit.toString());
        res.setHeader('X-Total-Page', result.pagination.totalPages.toString());

        res.status(200).json(
            ApiResponse.success(result, `${requestingUserRole.role === 'admin' ? "Users retrieved successfully" : "Students retrieved successfully"}`)
        );
    });

    updateUser = asyncHandler(async (req: Request, res: Response):Promise<void>  => {
        const { id } = req.params;
        const updateData: updateUserInput = req.body;

        const user = await userService.updateUser(id, updateData);
        
        res.status(200).json(
            ApiResponse.success({ user }, "User updated successfully")  // ✅ Data first, message second
        );
    });

    deleteUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { id } = req.params;
        
        await userService.deleteUser(id);
        res.status(200).json(
            ApiResponse.success(null, "User deleted successfully")
        );
    });
};

export const userController = new UserController();