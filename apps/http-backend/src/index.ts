import express from "express";
import jwt from "jsonwebtoken";
const PORT = 3002;
const app = express();
import { CreateUserSchema, SigninSchema, CreateRoomSchema } from "@drawy/common/dbtypes";
import { JWT_SECRET } from "@drawy/common-backend/config";
import { prismaClient } from "@drawy/db";
import { hashPassword } from "./genpass.ts";
import { compare } from "bcrypt";
import { middleware } from "./middleware.ts";
import cors from "cors";

app.use(express.json());
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true, 
}));
app.listen(PORT, () => {
    console.log("Http server is running on port " + PORT);
});
app.get("/", (req, res) => {
    console.log("received request");
    res.send("Hello");
})
app.post('/signin', async (req, res) => {
    console.log("received req")
try {
    const parsedData = SigninSchema.safeParse(req.body);
    console.log(parsedData);
    if (!parsedData.success) {
        console.log("didnt parse");
        res.json({
            message: "Incorrect Input"
        })
        return;
    }
        const user = await prismaClient.user.findFirst({
        where: {
            username: parsedData.data.username,
        }

    })
    if (!user) {
        res.status(403).json({
            message: "Wrong credentials or the accound dosent exist"
        })
        return;
    }

    const isValisPassword = await compare(parsedData.data.password, user.password);
    
    if(!isValisPassword) {
        return res.status(403).json({
            message: "Wrong credentials"
        })
    }

    const token = jwt.sign({ userId: user?.id, username: user.username }, JWT_SECRET);

    res.cookie(
        "auth_token",
        token,
        {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 60*60*1000,
            path: "/"
        }
    )
    res.json({
        token: token,
        id: user.id
    })

    } catch(e) {
        return res.status(500).json({
            message: "Internal server error"
        })
    }
})

app.post('/signup', async (req, res) => {
    console.log("received req on signup route");
    const parsedData = CreateUserSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.json({
            message: "Incorrect Input"
        })
        return;
    }
    try {
        let password = await hashPassword(parsedData.data.password);

        console.log("this is the generated password after hashing" + password);
        if (typeof password != 'string') {
            res.status(403).json({
                message: "password conversion failed",
            })
            return;
        };

        const user = await prismaClient.user.create({
            data: {
                email: parsedData.data.email,
                username: parsedData.data.username,
                password: password
            }
        })

        res.json({
            id: user.id
        })
    } catch (e) {
        console.log(e);
        res.status(411).json({
            message: "Something went wrong"
        })
    }
})

app.post('/createRoom', middleware, async (req, res) => {
    const parsedData = CreateRoomSchema.safeParse(req.body);
    console.log(parsedData);
    if (!parsedData.success) {
        res.json({
            message: "Incorrect Input"
        })
        return;
    }

    const userId = req.userId;
    if(typeof parsedData.data?.name !== 'string') {
        return res.status(403).json({
            message: "something went wrong"
        })
    }
    const room = await prismaClient.room.create({
        data: {
            slug: parsedData.data?.name,
            adminId: userId
        }
    })

    res.json({
        roomId: room.id
    })
})

app.get("/rooms/:roomId", middleware, async (req, res) => {
    console.log("received req for roomId")
    
    const roomId = Number(req.params.roomId);

    if (isNaN(roomId)) {
        return res.status(400).json({ error: "Invalid roomId" });
    }

    const chats = await prismaClient.chat.findMany({
        where: { roomId },
        take: 50,
        orderBy: { id: "asc" }
    });

    res.json({ chats });
});


app.get("/rooms", middleware, async (req, res) => {
    console.log("got the rooms request");
    const rooms = await prismaClient.room.findMany();

    res.json({
        rooms
    })
})

app.get("/chats/:roomId", middleware, async (req, res) => {
    let roomId = Number(req.params.roomId);
    const messages = await prismaClient.chat.findMany({
        where: {
            roomId: roomId,
        }
    })
    
    res.json({
        messages
    })
})

app.get("/getUsername/:userId", async (req, res) => {
    let userId = req.params.userId;
    const user = await prismaClient.user.findFirst({
        where: {
            id: userId
        }
    })
    let username = user?.username;
    res.json({
        username
    })
})

app.get("/room/:slug", async (req, res) => {
    let slug = req.params.slug;

    let room = await prismaClient.room.findFirst({
        where: {
            slug: slug
        }
    })
    let roomId = room?.id;
    res.json({
        roomId
    })
})