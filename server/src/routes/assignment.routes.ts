import { assignmentContorller } from '@/controllers/assignment.controller';
import { authenticate, authorize } from '@/middleware/auth.middleware';
import { handleMulterError, requireFile, uploadAssignmentFile } from '@/middleware/upload.middleware';
import { validate } from '@/middleware/validate.middleware';
import { closeAssignmentSchema, createAssignmentSchema, DeleteAssignmentSchema, deleteFileSchema, getAssignmentSchema, listAssignmentSchema, publishAssignmentSchema, updateAssignmentSchema, uploadFileSchema } from '@/validators/assignment.validator';
import { Router } from 'express';

const router = Router();

router.use(authenticate);

// --------- teacher/admin specific routes
// These must come BEFORE /:id routes to avoid conflicts

// get assignments (teacher's own)
router.get(
    '/my',
    authorize('teacher', 'admin'),
    validate(listAssignmentSchema),
    assignmentContorller.getMyAssignments
);

// get teacher's statistics 
router.get(
    '/my/stats',
    authorize('admin', 'teacher'),
    assignmentContorller.getMyStats
);

// --------- CRUD ROUTES --------------
router.post(
    '/create',
    authorize('teacher', 'admin'),
    uploadAssignmentFile,
    handleMulterError,
    validate(createAssignmentSchema),
    assignmentContorller.create
);

router.get(
    '/',
    validate(listAssignmentSchema),
    assignmentContorller.getAll
);

// get assignment by id
router.get(
    '/:id',
    validate(getAssignmentSchema),
    assignmentContorller.getAssignmentById
);

// update assignment
router.patch(
    '/:id',
    authorize('teacher', 'admin'),
    validate(updateAssignmentSchema),
    assignmentContorller.update
);

// delete assignment
router.delete(
    '/:id',
    authorize('teacher', 'admin'),
    validate(DeleteAssignmentSchema),
    assignmentContorller.deleteAssignment
);

// ---------------- FILE ROUTES ------------------

// upload assignment file
router.post(
    '/:id/file',
    authorize('teacher', 'admin'),
    uploadAssignmentFile,
    handleMulterError,
    validate(uploadFileSchema),
    requireFile,
    assignmentContorller.uploadFile
);

// delete assignment file
router.delete(
    '/:id/file',
    authorize('teacher', 'admin'),
    validate(deleteFileSchema),
    assignmentContorller.deleteFile
);

// --------------------- STATUS ROUTES ----------------
router.post(
    '/:id/publish',
    authorize('teacher', 'admin'),
    validate(publishAssignmentSchema),
    assignmentContorller.publish
);

// close assignment 
router.post(
    '/:id/close',
    authorize('teacher', 'admin'),
    validate(closeAssignmentSchema),
    assignmentContorller.close
);

// reopen assignment
router.post(
    '/:id/reopen',
    authorize('teacher', 'admin'),
    validate(publishAssignmentSchema),
    assignmentContorller.reopen
);

export default router;