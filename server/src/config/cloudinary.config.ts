import { v2 as cloudinaryOriginal, ConfigOptions,  } from "cloudinary";
import { env } from "./env.config";


export const CLOUDINARY_CONFIG: ConfigOptions = {
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true
};

const cloudinary = cloudinaryOriginal;

cloudinary.config(CLOUDINARY_CONFIG);

export const CLOUDINARY_SETTINGS = {
    folders: {
        assignments: `${env.CLOUDINARY_FOLDER}/assignments`,
        submissions: `${env.CLOUDINARY_FOLDER}/submissions`,
        avatar: `${env.CLOUDINARY_FOLDER}/avatars`,
    },
    allowedFormats: {
        assignments: ['pdf', 'doc', 'docx', 'xlsx', 'zip', 'rar'],
        submissions: ['pdf', 'doc', 'docx', 'xlsx', 'zip', 'rar'],
        avatars: ['jpeg', 'jpg', 'png', 'webp']
    },
    maxFileSize: {
        assignments: 10 * 1024 * 1024, // 10 MB
        submissions: 20 * 1024 * 1024, // 20 MB
        avatars: 5 * 1024 * 1024, // 5 MB 
    },
    resourceTypes: {
        assignments: 'raw' as const,
        images: 'image' as const,
        auto: 'auto' as const,
    },
} as const;

// apply config
cloudinary.config(CLOUDINARY_SETTINGS);

export async function testCloudinaryConnection (): Promise<boolean> {
    try {
        const test = await cloudinary.api.ping();
        console.log("Cloudinary is running...");
        return test.result === 'ok';
    } catch (err) {
        console.log("Error occurred in cloudinary: ", err);
        return false;
    }
};

export { cloudinary };
export default cloudinary;