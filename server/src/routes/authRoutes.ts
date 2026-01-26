import { authController } from '@/controllers/auth.controller';
import { authenticate, verifyResourceOwnership } from '@/middleware/auth.middleware';
import { validate } from '@/middleware/validate.middleware';
import { changeCurrentPassword, forgotPasswordSchema, loginSchema, refreshTokenSchema, registerSchema, resetPasswordSchema, verifyEmailSchema } from '@/validators/auth.validation';
import { Router } from 'express';

const router  = Router();

router.post('/register', 
    validate(registerSchema),
    authController.register
);

router.post('/login',
    validate(loginSchema),
    authController.login
);

// router.post('/verify-email',
//     validate(verifyEmailSchema),
//     authController.verifyEmail
// );

// router.post('/forgot-password',
//     validate(forgotPasswordSchema),
//     authController.forgotPassword
// );

// router.post('/reset-password',
//     validate(resetPasswordSchema),
//     authController.resetPassword
// );

// refresh Token - doesn't need authentication
router.post('/refresh-token',
    validate(refreshTokenSchema),
    authController.refreshToken
);

// All routes below require authentication
router.use(authenticate);

router.post('/logout', 
    authController.logout
);

// Routes that need authentication
router.get('/profile',
    authController.getMe
);

// update password (✅)
router.patch('/change-password/:id',
    verifyResourceOwnership('id'),
    validate(changeCurrentPassword),
    authController.changeUserPassword
);

export default router;
