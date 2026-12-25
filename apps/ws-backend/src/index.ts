import WebSocket, { WebSocketServer } from "ws";
import { JWT_SECRET } from "@drawy/common-backend/config";
const PORT = 3001;
const wss = new WebSocketServer({ port: PORT });
import jwt from "jsonwebtoken";
import { prismaClient } from "@drawy/db";

interface User {
    userId: string,
    username: string,
    ws: WebSocket,
    rooms: number[],
}

let users: User[] = []

function checkUser(token: string) {
    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        if (typeof decoded == "string") {
            return null;
        }

        if (!decoded || !decoded.userId || !decoded.username) {
            return null;
        }

        return {
            userId: decoded.userId,
            username: decoded.username
        };
    } catch (e) {
        return null;
    }
    return null;
}

wss.on("connection", (ws, request) => {
    console.log("Websocket server running on port " + PORT);

    const url = request.url;
    if (!url) return;

    const queryParams = new URLSearchParams(url.split('?')[1]);
    const token = queryParams.get('token') || "";
    const user = checkUser(token);
    if (!user) {
        ws.send("Authorization failed: Wrong token provided");
        ws.close();
        return;
    }

    const { userId, username } = user;

    if (!userId) {
        ws.send("Authorization failed: Wrong token provided");
        ws.close();
        return;
    }
    users.push({ userId: userId, username: username, ws: ws, rooms: [] });

    ws.on("message", async (message) => {
        const data = JSON.parse(message.toString());

        if (data.type === "SUBSCRIBE") {
            const roomId = parseInt(data.roomId);
            const user = users.find(user => user.ws === ws);
            user?.rooms.push(roomId);
        }
        if (data.type === "UNSUBSCRIBE") {
            const roomId = data.roomId;
            const user = users.find(user => user.ws === ws);
            if (!user) return;
            user.rooms = user?.rooms.filter(x => x !== roomId);
        }

        if (data.type === "CHAT") {
            const roomId = parseInt(data.roomId);
            const isUser = users.find(x => x.rooms.includes(roomId));
            if (!isUser) {
                ws.send("Pls join this room to send and receive message");
                return;
            }
            users.forEach((user) => {
                if (user.rooms.includes(roomId)) {
                    user.ws.send(JSON.stringify({
                        type: "CHAT",
                        message: data.message,
                        authorId: userId,
                        username: username
                    }))
                }
            })
            if (!data.message) return;
            console.log("Inserting this data into the databse" + JSON.stringify({
                "authorId": userId,
                "message": data.message,
                "roomId": parseInt(data.roomId),
                "username": username
            }))
            let finalRoomId = Number(data.roomId);
            await prismaClient.chat.create({
                data: {
                    authorId: userId,
                    roomId: finalRoomId,
                    message: data.message
                }
            })
        }
    })
})