import { z } from 'zod';

const roleEnum = z.enum(["student", "teacher", "admin"]);

export const updateUserSchema = z.object({
    body: z.object({
        name: z
            .string()
            .min(2, "Name must have atleast 2 characters")
            .max(255, "Name must be lesser than 255 characters")
            .trim()
            .optional(),
        email: z
            .string()
            .email("Invalid email format")
            .max(255, "Email should not be more than 255 characters")
            .transform((email) => email.toLowerCase().trim())
            .optional(),
        role: roleEnum.optional()
    }).refine((data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided for update"
    }),
    params: z.object({
       id: z.string().uuid("Invalid user ID"), 
    }),
});

export const getUserSchema = z.object({
    params: z.object({
        id: z.string().uuid("Invalid user ID")
    })
});

export const getUsersSchema = z.object({
    query: z.object({
        page: z
            .string()
            .optional()
            .transform((val) => (val ? parseInt(val, 10) : 1))
            .pipe(z.number().min(1)),
        limit: z
            .string()
            .optional()
            .transform((val) => (val ? parseInt(val, 10) : 10))
            .pipe(z.number().min(1).max(100)),
        role: roleEnum.optional(),
        search: z.string().max(255).optional(),
        sortBy: z.enum(['name', 'email', 'created_at']).optional().default('created_at'),
        sortOrder: z.enum(['ASC', 'DESC']).optional().default('DESC')
    }),
});

export type updateUserInput = z.infer<typeof updateUserSchema>['body'];
export type listUserQuery = z.infer<typeof getUsersSchema>['query'];