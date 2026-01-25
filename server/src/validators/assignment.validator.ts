import { z } from 'zod';

export const uuidSchema = z.string().uuid("Valid id is required");
export const titleSchema = z.string().min(1, "Title must be provided").trim();
export const descriptionSchema = z.string().trim().optional();

export const maxScoreSchema = z.coerce.number().max(1000, "Score must not be greater than 1000").default(100);
export const gracePeriodSchema = z.coerce.number().min(0, "Grace period must be positive").default(0);

export const dueDateSchema = z
        .string()
        .datetime({ message: "Future date must be in ISO 8601 format"})
        .refine((date) => new Date(date) > new Date(), {
            message: "Due date must be in the future"
        });

export const statusSchema = z.enum(['draft', 'published', 'closed']);
export const sortFieldSchema = z.enum(['title', 'due_date', 'created_at', 'max_score', 'status']).default('created_at');
export const sortOrderSchema = z.enum(['ASC', 'DESC']).default('DESC');

// Assignment Schema
export const createAssignmentSchema = z.object({
    body: z.object({
        title: titleSchema,
        description: descriptionSchema,
        max_score: maxScoreSchema,
        due_date: dueDateSchema,
        grace_period_days: gracePeriodSchema
    }),
});

export const updateAssignmentSchema = z.object({
    body: z.object({
        title: titleSchema.optional(),
        description: descriptionSchema.optional(),
        max_score: maxScoreSchema.optional(),
        due_date: dueDateSchema.optional(),
        grace_period_days: gracePeriodSchema.optional()
    }).refine((data) => Object.keys(data).length > 0, {
        message: "Please provide atleast one field to update",
        path: ["updateAssignment"]
    }),
    params: z.object({
        id: uuidSchema
    })
});

export const listAllAssignments = z.object({
    query: z.object({
        page: z 
            .string()
            .optional()
            .transform((val) => val ? parseInt(val, 10) : 1)
            .pipe(z.number().min(1, "Page must be at least 1")),
        limit: z
            .string()
            .optional()
            .transform((val) => val ? parseInt(val, 10) : 10)
            .pipe(z.number().max(100, "Limit cannot exceed 1000")),
        
        status: statusSchema.optional(),
        teacher_id: uuidSchema.optional(),
        search: z
            .string()
            .max(100, "Provide less than 100 characters only")
            .transform((data) => data ? data.trim() : '')
            .optional(),

        due_before: z.string().datetime().optional(),
        due_after: z.string().datetime().optional(),
        is_overdue: z.string().optional().transform((val) => val === 'true'),

        sort_by: sortFieldSchema.optional(),
        sort_order: sortOrderSchema.optional()
    }),
});

export const uploadFileSchema = z.object({
    params: z.object({
        id: uuidSchema
    })
});

export const userIdSchema = z.object({
    params: z.object({
        id: uuidSchema
    })
});

export const getAssignmentSchema = z.object({
    params: z.object({
        id: uuidSchema
    })
});