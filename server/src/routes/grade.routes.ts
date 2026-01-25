import { gradeController } from "@/controllers/grade.controller";
import { authenticate, authorize } from "@/middleware/auth.middleware";
import { validate } from "@/middleware/validate.middleware";
import { gradeSubmissionSchema, updateGradeSchema, getStudentGradesSchema } from "@/validators/grade.validator";
import { Router } from "express";

const router = Router();

router.use(authenticate);

// Get my grades 
router.get(
    '/my',
    gradeController.getMyGrades
);

// Get specific student grades (teacher/admin only)
router.get(
    '/student/:id',
    authorize('teacher', 'admin'),
    validate(getStudentGradesSchema),
    gradeController.getStudentGrades
);

// Grade a submission (teachers only)
router.post(
    '/submission/:id',
    authorize('teacher'),
    validate(gradeSubmissionSchema),
    gradeController.submitGrade
);

// Get grade for a specific submission
router.get(
    '/submission/:id',
    authorize('teacher', 'admin', 'student'),
    gradeController.getGradeBySubmissionId
);

// Update existing grade (teachers only)
router.patch(
    '/submission/:id',
    authorize('teacher'),
    validate(updateGradeSchema),
    gradeController.updateGrade
);

export default router;