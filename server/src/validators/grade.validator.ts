import { z } from 'zod';

// ==================== REUSABLE SCHEMAS ====================

const uuidSchema = z.string().uuid('Invalid ID format');

// Score must be between 0 and max_score (validated in service)
const scoreSchema = z
  .number()
  .min(0, 'Score cannot be negative')
  .max(1000, 'Score cannot exceed 1000');

// ==================== GRADE SUBMISSION ====================

export const gradeSubmissionSchema = z.object({
  params: z.object({
    id: uuidSchema, // submission_id
  }),
  body: z.object({
    score: scoreSchema,
    potential_score: scoreSchema.optional().nullable(),
    feedback: z
      .string()
      .max(5000, 'Feedback cannot exceed 5000 characters')
      .trim()
      .optional()
      .nullable(),
  }),
});

// ==================== UPDATE GRADE ====================

export const updateGradeSchema = z.object({
  params: z.object({
    id: uuidSchema, // submission_id
  }),
  body: z
    .object({
      score: scoreSchema.optional(),
      potential_score: scoreSchema.optional().nullable(),
      feedback: z
        .string()
        .max(5000, 'Feedback cannot exceed 5000 characters')
        .trim()
        .optional()
        .nullable(),
    })
    .refine(
      (data) => Object.values(data).some((value) => value !== undefined),
      { message: 'At least one field must be provided for update' }
    ),
});

// ==================== GET STUDENT GRADES ====================

export const getStudentGradesSchema = z.object({
  params: z.object({
    id: uuidSchema, // student_id
  }),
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
    assignment_id: uuidSchema.optional(),
  }),
});

// ==================== TYPE EXPORTS ====================

export type GradeSubmissionInput = z.infer<typeof gradeSubmissionSchema>['body'];
export type UpdateGradeInput = z.infer<typeof updateGradeSchema>['body'];
export type GetStudentGradesQuery = z.infer<typeof getStudentGradesSchema>['query'];