import { dashboardRepository, AdminStats, TeacherStats, StudentStats } from "@/repositories/dashboard.repository";
import { UserRole } from "@/types/user.types";
import { redisService } from "./redis.services";

class DashboardService {
    
    async getStats(user_id: string, role: string): Promise<AdminStats | TeacherStats | StudentStats> {
        const cacheKey = `dashboard:stats:${user_id}`;
        
        const cachedStats = await redisService.get<AdminStats | TeacherStats | StudentStats>(cacheKey);
        if(cachedStats) {
            return cachedStats;
        }

        let stats;
        switch(role) {
            case 'admin':
                stats = await dashboardRepository.getAdminStats();
                break;
            case 'teacher':
                stats = await dashboardRepository.getTeacherStats(user_id);
                break;
            case 'student':
                stats = await dashboardRepository.getStudentStats(user_id);
                break;
            default:
                throw new Error("Invalid role");
        }

        await redisService.set(cacheKey, stats, 300); // Cache for 5 minutes
        return stats;
    }
}

export const dashboardService = new DashboardService();
