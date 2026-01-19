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
        resource_type = 'auto'
    } = options;

    if(max_fileSize && fileBuffer.length > max_fileSize) {
        throw ApiError.badRequest(`File too large. Allowed size ${(max_fileSize / (1024 * 1024)).toFixed(1)}MB`);
    };

    const fileExtension = getFileExtension(original_name);
    if(allowed_formats && allowed_formats.length > 0 && !allowed_formats.includes(fileExtension)) {
        throw ApiError.badRequest(`Invalid file extension. Allowed extensions ${allowed_formats.join(', ')}`);
    };

    const base64String = fileBuffer.toString('base64');
    const dataURI = `data:application/octet-stream;base64,${base64String}`;

    const file_public_id = generatePublicID(file_name || original_name);

    try {
        const result: UploadApiResponse = await cloudinary.uploader.upload(dataURI, {
            folder,
            public_id: file_public_id,
            resource_type: resource_type,

            use_filename: true,
            unique_filename: true,
            overwrite: false
        });

        return {
            file_url: result.secure_url,
            file_name: original_name,
            file_public_id: result.public_id,
            file_size: result.bytes,
            format: result.format || fileExtension,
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
        const result = await cloudinary.uploader.destroy(file_public_id, {
            resource_type,
            invalidate: true // ivalidate cdn cache i.e Content Delivery Network 
        });

        if(result.result === 'ok') {
            console.log("File deleted successfully");
            return true;
        }

        if(result.result === 'not found') {
            console.warn("file not found");
            return true;
        };

        console.warn(`Failed to delete ${file_public_id} with resource type: ${resource_type}`);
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
    resource_type: ResourceType = "raw"
): Promise<string> => {
    if(!file_public_id){
        console.warn("Public id is required");
    }

    const attachmentFlag = file_name ? `attachment:${file_name}` : 'attachment';

    return cloudinary.url(file_public_id, {
        secure: true,
        resource_type: resource_type,
        flags: attachmentFlag,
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