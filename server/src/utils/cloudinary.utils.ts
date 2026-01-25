import { ApiError } from "./ApiError";
import { UploadApiResponse } from "cloudinary";
import cloudinary, { CLOUDINARY_SETTINGS } from "@/config/cloudinary.config";

type ResourceType = 'raw' | 'image' | 'auto';

export interface UploadFileRequest {
    folder: string;
    file_name?: string;
    max_fileSize?: number;
    allowed_formats?: readonly string[];
    resource_type?: ResourceType;
};

export interface CloudinaryUploadResponse {
    file_url: string;
    file_public_id: string;
    file_size: number;
    file_name: string;
    format: string;
    resource_type: string;
};


export const getMimeType = (fileName: string): string => {
    const ext = getFileExtension(fileName);
    const mimeTypes: Record<string, string> = {
        'pdf': 'application/pdf',
        'doc': 'application/msword',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls': 'application/vnd.ms-excel',
        'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'ppt': 'application/vnd.ms-powerpoint',
        'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'zip': 'application/zip',
        'rar': 'application/x-rar-compressed',
        'txt': 'text/plain',
        'csv': 'text/csv',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
    };
    return mimeTypes[ext] || 'application/octet-stream';
};

export const UPloadToCloudinary = async (
    fileBuffer: Buffer,
    original_name: string,
    options: UploadFileRequest
): Promise<CloudinaryUploadResponse> => {
    const {
        folder,
        file_name,
        max_fileSize,
        allowed_formats,
        resource_type = 'raw'
    } = options;

    if(max_fileSize && fileBuffer.length > max_fileSize) {
        throw ApiError.badRequest(`File too large. Allowed size ${(max_fileSize / (1024 * 1024)).toFixed(1)}MB`);
    };

    const fileExtension = getFileExtension(original_name);
    if(allowed_formats && allowed_formats.length > 0 && !allowed_formats.includes(fileExtension)) {
        throw ApiError.badRequest(`Invalid file extension. Allowed extensions ${allowed_formats.join(', ')}`);
    };

    const mimeType = getMimeType(original_name);
    const base64String = fileBuffer.toString('base64');
    const dataURI = `data:${mimeType};base64,${base64String}`;

    const file_public_id = generatePublicID(file_name || original_name);

    try {
        const result: UploadApiResponse = await cloudinary.uploader.upload(dataURI, {
            folder,
            public_id: file_public_id,
            resource_type: resource_type,
            overwrite: false
        });

        return {
            file_url: result.secure_url,
            file_name: original_name,
            file_public_id: result.public_id,
            file_size: result.bytes,
            format: result.format,
            resource_type: result.resource_type
        };
    } catch (err) {
        console.log("Error uploading file to the cloudinary: ", err);
        throw ApiError.internal('Internal Server Error ');
    }    
};

export const uploadAssignmentFile = async (
    fileBuffer: Buffer, 
    fileName: string
): Promise<CloudinaryUploadResponse> => {
    return UPloadToCloudinary(fileBuffer, fileName, {
        folder: CLOUDINARY_SETTINGS.folders.assignments,
        file_name: fileName,
        max_fileSize: CLOUDINARY_SETTINGS.maxFileSize.assignments,
        allowed_formats: CLOUDINARY_SETTINGS.allowedFormats.assignments,
        resource_type: 'raw' 
    });
};

export const uploadSubmissionFile = async (
    fileBuffer: Buffer,
    fileName: string
): Promise<CloudinaryUploadResponse> => {
    return UPloadToCloudinary(fileBuffer, fileName, {
        folder: CLOUDINARY_SETTINGS.folders.submissions,
        file_name: fileName,
        max_fileSize: CLOUDINARY_SETTINGS.maxFileSize.submissions,
        allowed_formats: CLOUDINARY_SETTINGS.allowedFormats.submissions,
        resource_type: 'raw',
    });
};

// delete from cloudinary 
const deleteFromCloudinary = async (
    file_public_id: string,
    resource_type: ResourceType
): Promise<boolean> => {
    if(!file_public_id) {
        console.warn("Public id is required to delete file");
        return false;
    }

    try {
        // Try deleting with provided resource_type
        let result = await cloudinary.uploader.destroy(file_public_id, {
            resource_type,
            invalidate: true 
        });

        if(result.result === 'ok') return true;

        // If 'raw' failed (or not found), and we suspect it might be 'image' (e.g. PDF uploaded as auto), try 'image'
        if (resource_type === 'raw' && result.result === 'not found') {
             result = await cloudinary.uploader.destroy(file_public_id, {
                resource_type: 'image',
                invalidate: true 
            });
            if(result.result === 'ok') return true;
        }

        if(result.result === 'not found') {
            console.warn("file not found");
            return true;
        };

        console.warn(`Failed to delete ${file_public_id}`);
        return false;
    } catch(err) {
        console.warn("Error occurred", err);
        return false;
    };
};

// delete assignment file
export const deleteAssignmentFile = async (
    public_id: string
): Promise<boolean> => {
    // Default to 'raw' but deleteFromCloudinary will fallback to 'image' if needed
    return deleteFromCloudinary(public_id, 'raw');
}

export const deleteSubmissionFile = async(
    file_public_id: string,
): Promise<boolean> => {
    return deleteFromCloudinary(file_public_id, 'auto');
}

export const getDownloadUrl = async (
    file_public_id: string,
    file_name: string,
    resource_type = 'raw'
): Promise<string> => {

    if (!file_public_id) {
        throw new Error("Public id is required");
    }

    return cloudinary.url(file_public_id, {
        secure: true,
        resource_type: resource_type,
        sign_url: true,
        attachment: file_name,
    });
};

export const getFileExtension = (
    fileName: string
): string => {
    const extension = fileName.split('.');
    return extension.length > 1 ?  extension.pop()!.toLowerCase() : '';
};

export const generatePublicID = (
    fileName: string
): string => {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
     const nameWithoutExtension = fileName.replace(/\.[^/.]+$/, '');
    const sanitizedName = nameWithoutExtension
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .substring(0, 50);

    return `${sanitizedName}-${timestamp}-${randomString}`;
}