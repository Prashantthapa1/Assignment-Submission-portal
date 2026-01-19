import { submissionController } from "@/controllers/submission.controller";
import { authenticate, authorize } from "@/middleware/auth.middleware";
import { validateIdSchema } from "@/validators/submission.validator";
import { Router } from "express";
import { validate } from "@/middleware/validate.middleware";

const router = Router();

router.use(authenticate);

// get download link of a submission file
router.get(
    '/:id/download',
    validate(validateIdSchema),
    submissionController.getDownloadLink
);

router.use(authorize('admin', 'teacher'));

// get submission by id
router.get(
    '/:id',
    validate(validateIdSchema),
    submissionController.getSubmissionById
);


// delete submission
router.delete(
    '/:id',
    validate(validateIdSchema),
    submissionController.deleteSubmission
);

export default router;