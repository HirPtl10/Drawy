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
import cookieParser from "cookie-parser";

app.use(express.json());
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));
app.use(cookieParser())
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

        let token = req.cookies.token;
        try {
            if (token) {
                let decoded = jwt.verify(token, JWT_SECRET)
                if (decoded) {
                    console.log("Already logged in confirmed")
                    return res.json({ message: "Already Signed in" })
                }
            }

        } catch (e) {
            console.log("alredy logged in error " + e)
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

        if (!isValisPassword) {
            return res.status(403).json({
                message: "Wrong credentials"
            })
        }

        const newToken = jwt.sign({ userId: user?.id, username: user.username }, JWT_SECRET);

        res.cookie(
            "token",
            newToken,
            {
                httpOnly: true,
                secure: true,
                sameSite: "strict",
                maxAge: 60 * 60 * 1000,
                path: "/"
            }
        )
        res.json({
            token: newToken,
            id: user.id
        })
        console.log("Cookie sent!")
    } catch (e) {
        return res.status(500).json({
            message: "Internal server error" + e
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
    if (typeof parsedData.data?.name !== 'string') {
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

    try {
        console.log("got the rooms request");
        const rooms = await prismaClient.room.findMany();
        res.json({
            rooms
        })
    } catch (e) {
        console.log(e)
    }
})

app.get("/chats/:roomId", middleware, async (req, res) => {
    let roomId = Number(req.params.roomId);
    const messages = await prismaClient.chat.findMany({
        where: {
            roomId: roomId,
        },
        include: {
            author: {
                select: {
                    username: true
                }
            }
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

app.post("/createCanvas", middleware, async (req, res) => {
    console.log("req is here for canvas")
    let userId = req.userId;
    let name = req.body.name;

    try {
        let canvas = await prismaClient.canvas.create({
            data: {
                name: name,
                ownerId: userId
            }
        })

        res.json({
            name: canvas.name,
            id: canvas.id
        })
    } catch (e) {
        console.log(e)
    }
})

app.get("/getCanvas", middleware, async (req, res) => {
    console.log("Request received to getcanvases")
    let userId = req.userId;

    let canvases = await prismaClient.canvas.findMany({
        where: {
            ownerId: userId
        }
    })

    res.json(canvases)
})

app.get("/getShapes/:id", middleware, async (req, res) => {
    let canvasId = req.params.id;

    try {
        let shapes = await prismaClient.shape.findMany({
            where: {
                canvasId: canvasId
            },
        })

        res.json(shapes)
    } catch (e) {
        console.log(e)
    }
})

app.post("/createShape/:canvasId", middleware, async (req, res) => {
    let canvasId = req.params.canvasId as string;
    console.log("CANVAS ID: " + canvasId)
    let { type, x, y, } = req.body;

    try {
        if (type == "rect") {
            let { width, height } = req.body;
            let newRect = await prismaClient.shape.create({
                data: {
                    canvasId: canvasId,
                    x: x,
                    y: y,
                    type: type,
                    width: width,
                    height: height,
                }
            })
        } else if (type == "circle") {
            let { radius } = req.body;
            let newCircle = await prismaClient.shape.create({
                data: {
                    canvasId: canvasId,
                    x: x,
                    y: y,
                    type: type,
                    radius: radius
                }
            })
        }

        res.json({message: "Shape created"});
    } catch (e) {
        console.log(e)
    }
})