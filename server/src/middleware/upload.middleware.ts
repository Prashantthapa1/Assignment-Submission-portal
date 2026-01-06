import multer, { FileFilterCallback } from "multer";
import { Request, Response, NextFunction } from "express";
import { ApiError } from "@/utils/ApiError";

// ----------------  CONFIGURATION  ------------------

// allowed file types by category
const ALLOWED_FILE_TYPES = {
    assignments: [
        'application/pdg',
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

// file extension mapping
const ALLOWED_EXTENSIONS = {
    assignments: ['pdf', 'doc', 'docx', 'xlsx', 'zip', 'rar', 'txt'],
    submissions: ['pdf', 'doc', 'docx', 'xlsx', 'zip', 'rar', 'txt'],
    images: ['jpg', 'jped', 'png', 'webp'],
};

// max file size in bytes
const MAX_FILE_SIZES = {
    assignments: 10 * 1024 * 1024,
    submissions: 20 * 1024 * 1024,
    images: 5 * 1024 * 1024,
};


// ------------------------ STORAGE --------------------------

// use memory storage for cloudinary uploads
const memoryStorage = multer.memoryStorage();

// ---------------- FILE FILTER -----------------
const createFileFilter = (category: keyof typeof ALLOWED_FILE_TYPES) => {
    return (
        req: Request,
        file: Express.Multer.File,
        callback: FileFilterCallback
    ): void => {
        const allowedMimeTypes = ALLOWED_FILE_TYPES[category];
        const allowedExtensions = ALLOWED_EXTENSIONS[category];

        // check mime type
        if(!allowedMimeTypes.includes(file.mimetype)) {
            const error = ApiError.badRequest(`Invalid file type. Allowed types: ${allowedExtensions.join(', ')}`);
            return callback(error);
        };

        // check extension
        const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
        if(!fileExtension || !allowedExtensions.includes(fileExtension)) {
            const error = ApiError.badRequest(`Invalid file extension. Allowed extensions: ${allowedExtensions.join(', ')}`);
            return callback(error);
        }

        callback(null, true);
    };
};

// ---------------------------- MULTER INSTANCE --------------------

// assignment file upload
export const assignmentUpload = multer({
    storage: memoryStorage,
    fileFilter: createFileFilter('assignments'),
    limits: {
        fileSize: MAX_FILE_SIZES.assignments,
        files: 1,
    },
});

// submission file upload
export const submissionUpload = multer({
    storage: memoryStorage,
    fileFilter: createFileFilter('submissions'),
    limits: {
        fileSize: MAX_FILE_SIZES.submissions,
        files: 1,
    },
});

// image upload
export const imageUpload = multer({
  storage: memoryStorage,
  fileFilter: createFileFilter('images'),
  limits: {
    fileSize: MAX_FILE_SIZES.images,
    files: 1,
  },
});

// generic file upload (any type within limits)
export const genericUpload = multer({
    storage: memoryStorage,
    limits: {
        fileSize: 20 * 1024 * 1024,
        files: 5,
    }
});

// ------------- MIDDLEWARE WRAPPERS ---------------------

// single assignment file upload
export const uploadAssignmentFile = assignmentUpload.single('file');

// submission upload
export const uploadSubmissionFile = submissionUpload.single('file');

// image
export const uploadImage = imageUpload.single('image');

// multiple file upload 
export const uploadMultipleFiles = (fieldName: string, maxcount: number = 5) => {
    return genericUpload.array(fieldName, maxcount);
};


// ------------------ ERROR HANDLER ------------------------

// handle multer errors
export const handleMulterError = (
    err: Error, 
    req: Request,
    _res: Response,
    next: NextFunction
): void => {
    if(err instanceof multer.MulterError) {
        switch(err.code) {
            case 'LIMIT_FILE_SIZE':
                next(ApiError.badRequest('File is too large'));
                break;
            case 'LIMIT_FIELD_COUNT':
                next(ApiError.badRequest('Too many files'));
                break;
            case 'LIMIT_UNEXPECTED_FILE':
                next(ApiError.badRequest('Unexpected file field'));
                break;
            default:
                next(ApiError.badRequest(`Upload error ${err.message}`));
        }
    } else if(err instanceof ApiError) {
        next(err);
    } else if(err) {
        next(ApiError.badRequest(err.message || 'File upload failed'));
    } else {
        next();
    };
};

// --------------- VALIDATION HELPERS -------------------

// check if request has file
export const requireFile = (
    req: Request, 
    _res: Response,
    next: NextFunction
): void => {
    if(!req.files || (Array.isArray(req.files) && req.files.length === 0)) {
        next(ApiError.badRequest('At least one file is required'));
        return;
    }
    next();
};

// optional file - just continue if no file
export const optionalFile = (
    req: Request, 
    _res: Response,
    next: NextFunction
) : void => {
    next();
};

// -------- exports---------
export const uploadConfig = {
    allowedTypes: ALLOWED_FILE_TYPES,
    allowedExtensions: ALLOWED_EXTENSIONS,
    maxFileSizes: MAX_FILE_SIZES, 
};