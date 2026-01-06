import { Router } from 'express';
import { userController } from "@/controllers/user.controller";
import { getUserSchema, getUsersSchema, updateUserSchema } from "@/validators/user.validation";
import { validate } from '@/middleware/validate.middleware';
import { authenticate, authorize, verifyResourceOwnership } from '@/middleware/auth.middleware';

const router = Router();

// Get users (paginated user)
router.use(authenticate);

router.get('/',
    authorize('admin', 'teacher'),
    validate(getUsersSchema),
    userController.getUsers
);

// get user by id
router.get('/:id',
    validate(getUserSchema),
    userController.getUserById
);

// Update user 
router.patch('/:id', 
    authorize('admin'),
    validate(updateUserSchema),
    userController.updateUser
);

router.delete('/:id', 
    authorize('admin'),
    userController.deleteUser
);

export default router;