import bcrypt, { hash } from "bcrypt";

let salt = 10;

export async function hashPassword(plainPass: string) {
    try {
        const hashedPassword = await bcrypt.hash(plainPass, salt);
        return hashedPassword;
    } catch(e) {
        console.log(e);
    }
}