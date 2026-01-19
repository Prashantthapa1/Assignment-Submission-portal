import { Router, Request, Response } from "express";
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import assignmentRoutes from './assignment.routes';
import submissionRoutes from './submission.routes';

const router = Router();

router.get('/health', (_req:Request, res: Response) => {
    console.log("Server is running...");
    res.json({ 
        server: "OK" ,
        message: "Server is running",
        timeStamp: new Date().toISOString()
    });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/submissions', submissionRoutes); 

export default router;