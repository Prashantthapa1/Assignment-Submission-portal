import { authController } from '@/controllers/auth.controller';
import { authenticate, verifyResourceOwnership } from '@/middleware/auth.middleware';
import { validate } from '@/middleware/validate.middleware';
import { changeCurrentPassword, loginSchema, refreshTokenSchema, registerSchema } from '@/validators/auth.validation';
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
