import { z } from 'zod';

const uuidShema = z.string().uuid("Invalid ID format");

const contentSchema = z
    .string()
    .max(500, "Content cannot exceed 500 characters")
    .trim()
    .optional()
    .nullable();

export const assignmentSubmissionSchema = z.object({
    params: z.object({
        id: uuidShema,
    }),
    body: z.object({
        content: contentSchema
    })
});

export const getAssignmentSubmissionsSchema = z.object({
    params: z.object({
        id: uuidShema
    }),
});

export const validateIdSchema = z.object({
    params: z.object({
        id: uuidShema
    }),
});