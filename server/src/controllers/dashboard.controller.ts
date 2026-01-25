import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ApiResponse } from "@/utils/ApiResponse";
import { dashboardService } from "@/services/dashboard.service";

class DashboardController {
    
    getStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const user_id = req.user!.id;
        const role = req.user!.role;

        const stats = await dashboardService.getStats(user_id, role);

        res.status(200).json(
            ApiResponse.success(
                stats,
                "Dashboard stats retrieved successfully"
            )
        );
    });
}

export const dashboardController = new DashboardController();
