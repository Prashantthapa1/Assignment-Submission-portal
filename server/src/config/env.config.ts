import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
    PORT: z.string().default('3000'),
    NODE_ENV: z.enum(['development', 'production']).default('development'),

    // Database
    DB_HOST: z.string().default('localhost'),
    DB_PORT: z.string(),
    DB_NAME: z.string(),
    DB_USER: z.string(),
    DB_PASS: z.string(), 
    DB_SSL: z.string().default('false'),
    
    // JWT SECRET
    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.string().default('1hr'),
    JWT_REFRESH_SECRET: z.string().min(32),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

    // Mail
    EMAIL_PROVIDER: z.enum(['gmail', 'outlook', 'mailtrap', 'custom']).default('custom'),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.string().optional(),
    SMTP_SECURE: z.string().optional(),
    SMTP_USER: z.string(),
    SMTP_PASS: z.string(),
    EMAIL_FROM_NAME: z.string().default('Assignment Portal'),
    EMAIL_FROM_ADDRESS: z.string().email(),
    CLIENT_URL: z.string().url(),

    // Cloudinary
    CLOUDINARY_CLOUD_NAME: z.string(),
    CLOUDINARY_API_KEY: z.string(),
    CLOUDINARY_API_SECRET: z.string(),
    CLOUDINARY_FOLDER: z.string().default('assignment-portal'),

    REDIS_HOST: z.string(),
    REDIS_PORT: z.string(),
    REDIS_PASSWORD: z.string(),
    REDIS_TLS: z.string().default('false'),

    CORS_ORIGIN: z.string(),

    COOKIE_SECRET: z.string(),
    COOKIE_SECURE: z.string().default('false')
});

// safe parse returns an object which has success property(true/false)
// And the parsed data or error details. 
const parsed = envSchema.safeParse(process.env);

if(!parsed.success) {
    console.log("Failed to parse environment variables...");
    console.error(parsed.error.flatten().fieldErrors)
    process.exit(1); // process exits with status code of 1 ("error" or "failure") 0-> "success or no error"
};

export const env = parsed.data;

export const isProduction = env.NODE_ENV === 'production';
export const isDevelopment = env.NODE_ENV === 'development';