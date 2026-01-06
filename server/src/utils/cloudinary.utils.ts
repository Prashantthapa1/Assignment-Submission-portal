import cloudinary, { CLOUDINARY_SETTINGS } from "@/config/cloudinary.config";
import { ApiError } from "./ApiError";
import { UploadApiResponse } from "cloudinary";

export interface CloudinaryUploadResult {
    url: string;
    publicId: string;
    fileName: string;
    fileSize: number;
    format: string;
    resourceType: string;
};

export interface CloudinaryUploadOptions {
    folder: string;
    resourceType?: 'raw' | 'image' | 'auto';
    allowedFormats?: readonly string[];
    maxFileSize?: number;
    fileName?: string;
};

export type CloudinaryFolder = keyof typeof CLOUDINARY_SETTINGS.folders;


// ----------- UPLOAD FUNCTIONS ---------------

// upload file buffer to cloudinary
export const uploadToCloudinary = async (
    fileBuffer: Buffer,
    originalName: string,
    options: CloudinaryUploadOptions
): Promise<CloudinaryUploadResult> => {
    const {
        folder,
        resourceType = 'auto',
        allowedFormats,
        maxFileSize,
        fileName,
    } = options;

    // validate file size
    if (maxFileSize && fileBuffer.length > maxFileSize) {
        const maxSizeMB = (maxFileSize / (1024 * 1024)).toFixed(1);
        throw ApiError.badRequest(`File size exceeds maximum allowed size of ${maxSizeMB}MB`);
    }

    // get file extension
    const fileExtension = getFileExtenstion(originalName);

    // validate file format
    if(allowedFormats && allowedFormats.length > 0) {
        if(!allowedFormats.includes(fileExtension.toLowerCase())) {
            throw ApiError.badRequest(`File format '${fileExtension}' not allowed. Allowed formats: ${allowedFormats.join(', ')}`);
        }
    }

    // Convert buffer to base64 data URI
    const base64String = fileBuffer.toString('base64');
    const dataUri = `data:application/octet-stream;base64,${base64String}`;

    // Generate unique public ID
    const publicId = generatePublicId(fileName || originalName);

    try {
        const result: UploadApiResponse = await cloudinary.uploader.upload(dataUri, {
            folder,
            public_id: publicId,
            resource_type: resourceType,
            use_filename: true,
            unique_filename: true,
            overwrite: false,
        });

        return {
            url: result.secure_url,
            publicId: result.public_id,
            fileName: originalName,
            fileSize: result.bytes,
            format: result.format || fileExtension,
            resourceType: result.resource_type,
        };
    } catch(err) {
        console.error('Cloudinary upload error: ', err);
        throw ApiError.internal('Failed to upload file to cloud storage');
    }
};

// upload assignment file
export const uploadAssignmentFile = async (
    fileBuffer: Buffer,
    originalName: string,
): Promise<CloudinaryUploadResult> => {
    return uploadToCloudinary(fileBuffer, originalName, {
        folder: CLOUDINARY_SETTINGS.folders.assignments,
        resourceType: CLOUDINARY_SETTINGS.resourceTypes.documents,
        allowedFormats: CLOUDINARY_SETTINGS.allowedFormats.assignments,
        maxFileSize: CLOUDINARY_SETTINGS.maxFileSize.assignments
    });
};

// upload submission file
export const uploadSubmissionFile = async (
    fileBuffer: Buffer,
    originalName: string,
    studentId: string,
): Promise<CloudinaryUploadResult> => {
    // create subfolder for each student
    const folder = `${CLOUDINARY_SETTINGS.folders.submissions}/${studentId}`;

    return uploadToCloudinary(fileBuffer, originalName, {
        folder,
        resourceType: CLOUDINARY_SETTINGS.resourceTypes.auto,
        allowedFormats: CLOUDINARY_SETTINGS.allowedFormats.submissions,
        maxFileSize: CLOUDINARY_SETTINGS.maxFileSize.submissions
    });
};

// upload avatar image
export const uploadAvatar = async (
    fileBuffer: Buffer,
    originalName: string,
    userId: string,
): Promise<CloudinaryUploadResult> => {
    const folder = CLOUDINARY_SETTINGS.folders.avatars;
    
    return uploadToCloudinary(fileBuffer, originalName, {
        folder,
        resourceType: CLOUDINARY_SETTINGS.resourceTypes.images,
        allowedFormats: CLOUDINARY_SETTINGS.allowedFormats.avatars,
        maxFileSize: CLOUDINARY_SETTINGS.maxFileSize.avatars,
        fileName: userId,
    });
};

export const deleteFromCloudinary = async (
    publicId: string,
    resourceType: 'raw' | 'image' | 'auto' = 'raw'
): Promise<boolean> => {
    if(!publicId) {
        console.warn('No public ID provided for deletion');
        return false;
    }

    try {
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType,
            invalidate: true // invalidate CDN cache
        });

        if(result.result === 'ok') {
            console.log(`Deleted from clooudinary: ${publicId}`);
            return true;
        };

        if(result.result === 'not found') {
            console.warn(`File not found in Cloudinary: ${publicId}`);
            return true; // Conisdered deleted if not fouond
        };

        console.error(`Failed to delete from Cloudinary: ${publicId}`, result);
        return false;
    } catch (err) {
        console.error('Cloudinary delete error: ', err);
        throw ApiError.internal("Failed to delete file from cloud storage");
    }
};

// delete assignment file
export const deleteAssignmentFile = async (publicId: string): Promise<boolean> => {
    return deleteFromCloudinary(publicId, 'raw');
};

// delete submission file
export const deleteSubmissionFile = async (publicId: string): Promise<boolean> => {
    return deleteFromCloudinary(publicId, 'auto');
};

// delete mutliple files 
export const deleteMultipleFiles = async (
    publicIds: string[],
    resourceType: 'raw' | 'image' | 'auto' = 'raw'
): Promise<{ deleted: string[]; failed: string[] }> => {
    const deleted: string[] = [];
    const failed: string[] = [];

    for (const publicId of publicIds) {
        try {
            const success = await deleteFromCloudinary(publicId, resourceType);
            if(success) {
                deleted.push(publicId);
            } else {
                failed.push(publicId);
            }
        } catch (err) {
            failed.push(publicId);
        }
    };

    return { deleted, failed };
}

// --------- URL HEADERS --------------
export const getOptimizedUrl = (
    publicId: string,
    options: {
        width?: number;
        height?: number;
        quality?: number | 'auto';
        format?: string;
    } = {}
): string => {
    const { width, height, quality = 'auto', format } = options;

    const transformations: string[] = [];

    if(width) transformations.push(`w_${width}`);
    if(height) transformations.push(`h_${height}`);
    if(quality) transformations.push(`q_${quality}`);
    if(format) transformations.push(`f_${format}`);

    return cloudinary.url(publicId, {
        secure: true,
        transformation: transformations.length > 0 ? transformations.join(',') : undefined,
    });
};

// get download url
export const getDowloadUrl = (
    publicId: string,
    fileName: string,
    resourceType: 'raw' | 'image' = 'raw'
): string => {
    return cloudinary.url(publicId, {
        secure: true,
        resource_type: resourceType,
        flags: 'attachment',
        // encode filename for content disposition header
        attachment: encodeURIComponent(fileName),
    });
};

//  ================= HELPER FUNCTIONS ===================

// get file extension from file name
export const getFileExtenstion = (fileName: string): string => {
    const parts = fileName.split('.');
    return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
};

export const generatePublicId = (originalName: string): string => {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
    const nameWithoutExtension = originalName.replace(/\.[^/.]+$/, '');
    const sanitizedName = nameWithoutExtension
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .substring(0, 50);

    return `${sanitizedName}-${timestamp}-${randomString}`;
};

// validate file type
export const isAllowedFileType = (
    fileName: string,
    allowedTypes: string[]
): boolean => {
    const extension = getFileExtenstion(fileName);
    return allowedTypes.includes(extension);
};

// format file size for display
export const formatFileSize = (bytes: number): string => {
    if(bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

// get mime type from extension 
export const getMimeType = (extension: string): string => {
  const mimeTypes: Record<string, string> = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    zip: 'application/zip',
    rar: 'application/x-rar-compressed',
    txt: 'text/plain',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
  };

  return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
};