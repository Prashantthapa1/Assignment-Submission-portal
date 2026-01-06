import { uuid, z } from 'zod';

const uuidSchema = z.string().uuid("Invalid id format");

const assignmentStatusSchema = z.enum(['draft', 'published', 'closed'])
    .refine((val) => ['draft', 'published', 'closed'].includes(val), {
        message: "Status must be 'draft', 'published', or 'closed'"
    });

// Due date validation 
const futureDateSchema = z
    .string()
    .datetime({ message: "Invalid datetime format. Use ISO 8601 format"})
    .refine((date) => new Date(date) > new Date(), {
        message: "Due date must be in the future"
    });

// Due date for updates
const updateDateSchema = z
    .string()
    .datetime({ message: "Invalid datetime format. Use ISO 8601 format"})
    .refine((date) => new Date(date) > new Date(), {
        message: "Due date must be in the future"
    });

// Score validation
const scoreSchema = z
    .number()
    .int("Score must be a whole number")
    .min(1, "Score must be at least 1")
    .max(1000, "Score cannot exceed 1000");

// Title validation
const titleSchema = z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(255, "Title cannot exceed 255 characters")
    .trim();

// Description validation
const descriptionSchema = z
    .string()
    .max(5000, "Description cannot exceed 5000 characters")
    .trim()
    .optional()
    .nullable();

// Sort field validation
const sortFieldSchema = z.enum(['title', 'due_date', 'created_at', 'max_score', 'status']).optional();

const sortOrderSchema = z.enum(['ASC', 'DESC']).optional().default('DESC');


//          CREATE ASIGNMENT
export const createAssignmentSchema = z.object({
    body: z.object({
        title: titleSchema,
        description: descriptionSchema,
        due_date: futureDateSchema,
        max_score: scoreSchema.optional().default(100),
    }),
});

export const updateAssignmentSchema = z.object({
    body: z.object({
        title: titleSchema,
        description: descriptionSchema,
        due_date: updateDateSchema,
        max_score: scoreSchema.optional()
    }).refine((data) => Object.keys(data).length > 0, {
        // Object.values(data).some((value) => value !== undefined)
        message: "Atleast one field must be provided to update",
        path: ["updateAssignment"]
    }),
    query: z.object({
        id: uuidSchema
    }),
});

// ---------- GET ASSIGNMENT BY ID ----------
export const getAssignmentSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
});

// ---------- DELETE ASSIGNMENT ---------------
export const DeleteAssignmentSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
});

export const assignmentIdSchema = z.object({
    params: z.object({
        id: uuidSchema
    }),
});

// --------- LIST ASSIGNMENTS ---------------

export const listAssignmentSchema = z.object({
    query: z.object({
        page: z
            .string()
            .optional()
            .transform((val) => (val ? parseInt(val, 10) : 1))
            .pipe(z.number().min(1, 'Page must be at least 1')),
        limit: z
            .string()
            .optional()
            .transform((val) => (val ? parseInt(val, 10) : 10))
            .pipe(z.number().min(1).max(100, 'Limit cannot exceed 100')),
        
        // filters
        status: assignmentStatusSchema.optional(),
        teacher_id: uuidSchema,
        search: z.string().max(100, 'Search query too long').optional().transform((val) => val?.trim()),
        
        // Date filters
        due_before: z.string().datetime().optional(),
        due_after: z.string().datetime().optional(),
        is_overdue: z
            .string()
            .optional()
            .transform((val) => val === "true"),

        // Sorting
        sortBy: z.enum(['title', 'due_date', 'created_at']).optional().default('created_at'),
        sortOrder: z.enum(['ASC', 'DESC']).optional().default('DESC')         
    }),
});

//  ---------- PUBLISH ASSIGNMENT -----------
export const publishAssignmentSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
});

// -------- CLOSE ASSIGNMENT ---------
export const closeAssignmentSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
});

//  -------------- FILE UPLOAD ----------
export const uploadFileSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
});

// ----------- DELETE FILE -----------
export const deleteFileSchema = z.object({
  params: z.object({
    id: uuidSchema,
  }),
});


// ------------------- TYPE EXPORTS -----------------

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>['body'];
export type UpdateAssignmentInput = z.infer<typeof updateAssignmentSchema>['body'];
export type listAssignmentsQuery = z.infer<typeof listAssignmentSchema>['query'];
export type AssignmentIdParam = z.infer<typeof getAssignmentSchema>['params'];

// ------------- CUSTOM VALIDATION HELPERS --------------
export const validatePublishable = z.object({
    status: z.literal('draft').refine(
        (val) => val === 'draft', 
        { message: "Only drafts assignment can be published" }
    ),
    due_date: z.date().refine(
        (date) => date > new Date(),
        { message: "Cannot publish assignment with the past date" }
    ),
    title: z.string().min(1, "Assignment must have a title"),
});

export const validateCloseable = z.object({
    status: z.literal('published').refine(
        (val) => val === 'published', {
            message: "Only published assignments can be closed"
        }
    ),
});

export const validiateEditable = z.object({
    status: z.enum(['draft', 'published']).refine(
        (val) => ['draft', 'published'].includes(val), {
            message: "Closed assignments cannot be edited"
        }
    ),
});

export const validateDeletable = z.object({
    status: z.enum(['draft', 'closed']).refine(
        (val) => ['draft', 'closed'].includes(val),{
            message: "Published assignment cannot be deleted. Close it first"
        }
    ),
});