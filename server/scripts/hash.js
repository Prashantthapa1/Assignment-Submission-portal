import bcrypt from 'bcrypt';

const hashedPassword = async (pass) => {
    return await bcrypt.hash(pass, 12);
}

const hash = await hashedPassword("Admin@123");
console.log("pass: ", hash);