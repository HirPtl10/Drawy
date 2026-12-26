import { cookies } from "next/headers";
import ChatRoomClient from "./ChatRoomClient";

async function getChats(roomId: string, token: string) {
    const res = await fetch(`http://localhost:3002/chats/${roomId}`, {
        method: "GET",
        headers: {
            Authorization: `${token}`,
            'Content-Type': 'application/json'
        },
        cache: "no-cache",
    });
    const data = await res.json();
    return data.messages;
}

export default async function ChatRoom({ id }: { id: string }) {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value as string;
    const roomId = id;
    const messages = await getChats(roomId, token);
    return (
        <ChatRoomClient id={roomId} messages={messages} token={token} />
    );
}
