import { v2 as cloudinary, ConfigOptions } from 'cloudinary';
import { env } from './env.config';

// --------- CONFIGURATION ----------
const cloudinaryConfig: ConfigOptions = {
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true, // Always uses https
};

// apply configuration 
cloudinary.config(cloudinaryConfig);

// ------------ UPLOAD SETTING ------------
export const CLOUDINARY_SETTINGS = {
    // folder structure
    folders: {
        assignments: `${env.CLOUDINARY_FOLDER}/assignments`,
        submissions: `${env.CLOUDINARY_FOLDER}/submissions`,
        avatars: `${env.CLOUDINARY_FOLDER}/avatars`,
    },

    // Allowed file formats
    allowedFormats: {
        assignments: ['pdf', 'doc', 'docx', 'zip', 'txt', 'ppt', 'pptx', 'xls', 'xlsx'],
        submissions: ['pdf', 'doc', 'docx', 'zip'],
        avatars: ['jpg', 'jpeg', 'png', 'webp'],
    },

    // Max file sizes (in bytes)
    maxFileSize: {  
        assignments: 10 * 1024 * 1024, // 10 MB
        submissions: 20 * 1024 * 1024, // 20 MB
        avatars: 2 * 1024 * 1024, // 2 MB
    },

    // Resource types
    resourceTypes: {
        documents: 'raw' as const, // For non-media files (pdf, doc, etc)
        images: 'image' as const, // For images
        auto: 'auto' as const, // Auto detect
    },
} as const;

// ------------------ CONNECTION TEST -----------
export const verfiyCloudinaryConnection = async (): Promise<boolean> => {
    try {
        const result = await cloudinary.api.ping();
        console.log('✅ Cloudinary connected successfully');
        return result.status === 'ok';
    } catch(err) {
        console.error('❌ Cloudinary connection failed:', err);
        return false;
    };
};

export { cloudinary };
export default cloudinary;