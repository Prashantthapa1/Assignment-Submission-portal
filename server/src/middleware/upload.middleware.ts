import { ApiError } from "@/utils/ApiError";
import { Request, Response, NextFunction } from "express";
import multer, { FileFilterCallback } from "multer";

const ALLOWED_MIME_TYPES = {
    assignments: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/zip',
        'application/x-zip-compressed',
        'application/x-rar-compressed',
        'text/plain',
    ],
    submissions: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/zip',
        'application/x-zip-compressed',
        'application/x-rar-compressed',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/webp',
    ],
    images: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
    ],
};

const ALLOWED_FORMATS = {
    assignments: ['doc', 'docs', 'pdf', 'xlsx', 'zip', 'rar', 'txt'],
    submissions: ['doc', 'docx', 'pdf', 'zip', 'png', 'jpeg', 'webp'],
    images: ['jpeg', 'png', 'webp'],
};

const ALLOWED_FILE_SIZE = {
    assignments: 10 * 1024 * 1024, // 10 MB
    submissions: 20 * 1024 * 1024, // 20 MB
    avatars: 5 * 1024 * 1024 // 5 MB
};

const memoryStorage = multer.memoryStorage();

const createFileFilter = (category: keyof typeof ALLOWED_MIME_TYPES) => {
    return (
        req: Request,
        file: Express.Multer.File,
        callback: FileFilterCallback
    ): void => {
        const allowedMimeTypes = ALLOWED_MIME_TYPES[category];
        const allowedExtension = ALLOWED_FORMATS[category];

        if(!allowedMimeTypes.includes(file.mimetype)) {
            const error = ApiError.badRequest(`Invalid file type. Allowed ${allowedMimeTypes.join(', ')}`);
            return callback(error);
        };

        const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
        if(!fileExtension || !allowedExtension.includes(fileExtension)) {
            const error = ApiError.badRequest(`Invalid extension. Allowed extension ${allowedExtension.join(', ')}`);
            return callback(error);
        };

         callback(null, true);
    }
};

const uploadAssignment = multer({
    storage: memoryStorage,
    fileFilter: createFileFilter('assignments'),
    limits: {
        fileSize: ALLOWED_FILE_SIZE['assignments'],
        files: 1
    }
});

const uploadSubmission = multer({
    storage: memoryStorage,
    fileFilter: createFileFilter('submissions'),
    limits: {
        fileSize: ALLOWED_FILE_SIZE['submissions'],
        files: 1
    }
});

const genericUpload = multer({
    storage: memoryStorage,
    limits: {
        fileSize: 20 * 1024 * 1024,
        files: 1
    }
});

export const uploadAssignmentFile = uploadAssignment.single('file');
export const uploadSubmissionFile = uploadSubmission.single('file');

export const handleMulterError = (
    err:Error,
    _req: Request,
    _res: Response,
    next: NextFunction
) => {
    if(err instanceof multer.MulterError) {
        switch (err.code) {
            case 'LIMIT_FILE_SIZE':
                next(ApiError.badRequest("File sized exceed"));
            case 'LIMIT_FIELD_COUNT':
                next(ApiError.badRequest("Too many files"));
            case 'LIMIT_UNEXPECTED_FILE':
                next(ApiError.badRequest("Unexpected file field"));
            default:
                next(ApiError.badRequest(`Failed to upload file: ${err}`));
        };
    } else if(err instanceof ApiError) {
        next(err.message);
    } else if (err) {
        next(err);
    } else {
        next();
    };
};

export const requireFile = (
    req: Request,
    _res: Response,
    next: NextFunction
): void => {
    if(!req.file) {
        throw ApiError.badRequest("File is required");
    }
    next();
};

export const UPLOAD_CONFIG = {
    ALLOWED_MIME_TYPES,
    ALLOWED_FORMATS,
    ALLOWED_FILE_SIZE
};