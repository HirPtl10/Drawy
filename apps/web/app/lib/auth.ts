import { cookies } from "next/headers";

export async function getToken() {
    let cookieStore = await cookies();
    return cookieStore.get("auth_token")?.value;
}