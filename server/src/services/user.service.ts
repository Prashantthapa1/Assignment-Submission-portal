import { authRepository } from "@/repositories/authRepository";
import { PaginatedResult } from "@/types/common.types";
import { UpdateUserDTO, UserFilters, UserWithoutPassword } from "@/types/user.types";
import { ApiError } from "@/utils/ApiError";

class UserService {

    async getUserById(id: string, requestingUserId: string, requestingUserRole: string): Promise<UserWithoutPassword> {
        const user = await authRepository.findByIdWithoutPassword(id);
        if(!user) {
            throw ApiError.notFound("User not found");
        }
        
        // Admin can view anyone
        if (requestingUserRole === 'admin') {
            return user;
        }
        
        // Users can view their own profile
        if (requestingUserId === id) {
            return user;
        }
        
        // Teachers can only view students
        if (requestingUserRole === 'teacher' && user.role === 'student') {
            return user;
        }
        
        // All other cases are forbidden
        throw ApiError.forbidden("Access denied - insufficient permissions to view this user");
    }

    async getUsers(userFilters: UserFilters, requestingUserRole: string): Promise<PaginatedResult<UserWithoutPassword>> {
        // Teachers can only see students
        if (requestingUserRole === 'teacher') {
            userFilters.role = 'student';
        }
        // Admins can see all users (no filter needed)
        // Students shouldn't reach this endpoint but if they do, they get nothing
        
        return await authRepository.findAllPaginated(userFilters);
    }

    async updateUser(id: string, updateData: UpdateUserDTO): Promise<UserWithoutPassword> {
        // Check if user exists
        const existingUser = await authRepository.findById(id);
        if (!existingUser) {
            throw ApiError.notFound("User not found");
        }

        // If email is being updated, check if new email is already taken by another user
        if (updateData.email && updateData.email !== existingUser.email) {
            const emailTaken = await authRepository.emailExists(updateData.email, id);
            if (emailTaken) {
                throw ApiError.conflict("Email already in use");
            }
        }

        // Update user in database
        const updatedUser = await authRepository.updateUser(id, updateData);
        if (!updatedUser) {
            throw ApiError.internal("Failed to update user");
        }

        return updatedUser;
    };

    async deleteUser(id: string): Promise<boolean> {
        const userExists = await authRepository.findById(id);
        if(!userExists){
            throw ApiError.notFound("User not found");
        }

        const deleted = await authRepository.delete(id);  // Used base method directly
        if(!deleted) {
            throw ApiError.internal("Failed to delete user");
        };
        return deleted;
    };

};

export const userService = new UserService();