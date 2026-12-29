import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";


export function middleware(req: Request, res: Response, next: NextFunction) {
    try {
        // const token = req.headers['authorization'] || "";
        let token = req.cookies.token;
        if (!token) {
            return res.status(403).json({
                message: "Authorization token is required"
            });
        }

        const decoded = jwt.verify(token, "12345");
        
        if (typeof decoded === 'object' && decoded !== null && 'userId' in decoded) {
            req.userId = decoded.userId;
            req.username = decoded.username;
            next();
        } else {
            res.status(469).json({
                message: "Invalid token format"
            });
        }
    } catch (error) {
        res.status(469).json({
            message: "Invalid or expired token"
        });
    }
}
