import { authenticate, authorize } from "@/middleware/auth.middleware";
import { Router } from "express";
import { validate } from "@/middleware/validate.middleware";
import { assignmentController } from "@/controllers/assignment.controller";
import { submissionController } from "@/controllers/submission.controller";
import { handleMulterError, requireFile, uploadAssignmentFile, uploadSubmissionFile } from "@/middleware/upload.middleware";
import { assignmentSubmissionSchema, getAssignmentSubmissionsSchema, validateIdSchema } from "@/validators/submission.validator";
import { 
    createAssignmentSchema, 
    getAssignmentSchema, 
    listAllAssignments, 
    updateAssignmentSchema, 
    uploadFileSchema,  
} from "@/validators/assignment.validator";

const router = Router();

router.use(authenticate);

// get all assignments 
router.get(
    '/',
    validate(listAllAssignments),
    assignmentController.findAllAssignments
)

// get teacher's statistics
router.get(
    '/my-stats',
    authorize('teacher', 'admin'),
    assignmentController.getMyStats
);

// find assignment by assignment id
router.get(
    '/:id',
    validate(getAssignmentSchema),
    assignmentController.findAssignmentById
);

// create assignment
router.post('/create',
    authorize('teacher'),
    uploadAssignmentFile,
    handleMulterError,
    validate(createAssignmentSchema),
    assignmentController.create
);

// upload file
router.post(
    '/:id/file',
    authorize('admin', 'teacher'),
    uploadAssignmentFile,
    handleMulterError,
    validate(uploadFileSchema),
    requireFile,
    assignmentController.uploadFile
);

// download file
router.get(
    '/:id/download',
    validate(getAssignmentSchema),
    assignmentController.downloadFile
);

// publish assignment
router.patch(
    '/:id/publish',
    authorize("admin", "teacher"),
    validate(getAssignmentSchema),
    assignmentController.publishAssignment
);

// close assignment
router.patch(
    '/:id/close',
    authorize("admin", "teacher"),
    validate(getAssignmentSchema),
    assignmentController.closeAssignment
);

//reopen assignment
router.patch(
    '/:id/reopen',
     authorize("admin", "teacher"),
    validate(getAssignmentSchema),
    assignmentController.reopenAssignment
);

// update asignment 
router.patch(
    '/:id',
    authorize("admin", "teacher"),
    validate(updateAssignmentSchema),
    assignmentController.updateAssignment
);

// delete assignment
router.delete(
    '/:id',
    authorize('admin', 'teacher'),
    validate(getAssignmentSchema),
    assignmentController.deleteAssignment
);

// remove file
router.delete(
    '/:id/file',
    authorize('admin', 'teacher'),
    validate(getAssignmentSchema),
    assignmentController.removeFile
);


// --------------------  SUBMISSIONS ROUTES -----------------------------

// submit assignemnt
router.post(
    '/:id/submit',
    authorize('student'),
    uploadSubmissionFile,
    handleMulterError,
    requireFile,
    validate(assignmentSubmissionSchema),
    submissionController.submit
);

// get all submissions related to particular assignment
router.get(
    '/:id/submissions',
    authorize('teacher', 'admin', 'student'),
    validate(getAssignmentSubmissionsSchema),
    submissionController.getAssignmentSubmissions
);

// get final submissions for an assignment
router.get(
    '/:id/final-submissions',
    authorize('teacher', 'admin'),
    validate(validateIdSchema),
    submissionController.getFinalSubmissionsForGrading
);

// get statistics of an assignment
router.get(
    '/:id/submissions/stats',
    authorize('teacher', 'admin'),
    submissionController.getAssignmentStats
);

// get attempt info
router.get(
    '/:id/attempt-info',
    authorize('student'),
    submissionController.getAttemptInfo
);

// ------------- GRADES --------------
// publish grades
router.patch(
    '/:id/publish-grades',
    authorize("admin", "teacher"),
    validate(getAssignmentSchema),
    assignmentController.publishGrades
);

export default router;