import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

// hashPassword is async because password hashing (using libraries like bcrypt) is a computationally intensive operation that can take time to complete.
// Making it async prevents blocking the main thread, so your server stays responsive while hashing passwords.
export const hashPassword = async (password: string):Promise<string> => {
    return await bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
    return bcrypt.compare(password, hashedPassword);
};