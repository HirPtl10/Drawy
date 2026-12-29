import { cookies } from "next/headers";
import ChatRoomClient from "./ChatRoomClient";

async function getChats(roomId: string, token: string) {
    const res = await fetch(`http://localhost:3002/chats/${roomId}`, {
        method: "GET",
        headers: {
            Cookie: `token=${token}`,
        },
        cache: "no-store",
    });

    if (!res.ok) {
        throw new Error(`Failed to fetch chats: ${res.status}`);
    }

    const data = await res.json();

    return data.messages.map((chat: any) => ({
        id: chat.id,
        authorId: chat.authorId,
        roomId: chat.roomId,
        message: chat.message,
        username: chat.author.username,
    }));
}

export default async function ChatRoom({ id }: { id: string }) {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        throw new Error("Unauthorized");
    }

    const messages = await getChats(id, token);

    return (
        <ChatRoomClient
            id={id}
            messages={messages}
            token={token}
        />
    );
}