import { NextResponse, NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: NextRequest) {
    const token = req.cookies.get("token")?.value;
    
    if (!token) {
        console.log("No token")
        return NextResponse.redirect(new URL("/login", req.url));
    }
    try {
    const secret = new TextEncoder().encode("12345");
    await jwtVerify(token, secret); 
    return NextResponse.next();

    } catch (e) {
    console.log("JWT verification failed:", e);
    return NextResponse.redirect(new URL("/login", req.url));
  }
   console.log("successfully verefied:)))")
    return NextResponse.next();
}

export const config = {
  matcher: ["/rooms", 
            "/rooms/:roomId",
            "/canvas",
            "/canvas/:id"
  ]
};