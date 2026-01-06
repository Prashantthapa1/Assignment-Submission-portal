export type UserRole = "student" | "teacher" | "admin";

export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    created_at: Date;
    modified_at: Date;
};

export interface UserWithoutPassword extends Omit<User, 'password'> {};

export interface CreateUserDTO {
    name: string;
    email: string;
    password: string;
    role?: UserRole
};

export interface UpdateUserDTO {
    name?: string;
    email?: string;
    password?: string;
    role?: UserRole;
};

export interface UserFilters {
    role?: UserRole;
    search?: string;
    page?: number;
    limit?: number;
};