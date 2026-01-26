import express, { Application } from 'express';
import './types/express.types';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.config';
import apiRoutes from './routes/index';
import { notFound } from './middleware/notFound.middleware';
import { ErrorHandler } from './middleware/error.middleware';

const app:Application = express();

// Security middleware
app.use(helmet());
app.use(cors({
    origin: env.CORS_ORIGIN.split(','),
    credentials: true,
    methods: ['GET', 'PUT', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(env.COOKIE_SECRET));

// Routes
app.use('/api', apiRoutes);

// 404 handler - must be after all routes
app.use(notFound);

// Error handling middleware (must be last)
app.use(ErrorHandler);

export default app;