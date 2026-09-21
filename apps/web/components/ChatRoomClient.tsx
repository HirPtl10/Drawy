"use client";
import { useEffect, useState } from "react";
import { useSocket } from "../hooks/useSocket";

interface Chat {
    id?: string;
    message: string;
    authorId?: string;
}

export default function ChatRoomClient({ id, messages, token }: {
    id: string;
    messages: Chat[];
    token: string;
}) {
    const [chats, setChats] = useState<Chat[]>(messages);
    const [currentMessage, setCurrentMessage] = useState("");
    const { socket } = useSocket(token);

    function handleCurrentMessage(e: React.ChangeEvent<HTMLInputElement>) {  // ← Add proper type
        const value = e.target.value;
        setCurrentMessage(value);
    }

    useEffect(() => {
        if (!socket) return;

        // if (socket.readyState === WebSocket.OPEN) {
        //     socket.send(JSON.stringify({
        //         type: "SUBSCRIBE",
        //         roomId: id
        //     }));
        // } else {
        //     socket.onopen = () => {
        //         console.log("Socket opened, subscribing...");
        //         socket.send(JSON.stringify({
        //             type: "SUBSCRIBE",
        //             roomId: id
        //         }));
        //     };
        // }

        socket.onopen = () => {
                console.log("Socket opened, subscribing...");
                socket.send(JSON.stringify({
                    type: "SUBSCRIBE",
                    roomId: id
                }));
            };

        const handleMessage = (event: MessageEvent) => {
            const parsedData = JSON.parse(event.data);
            if (parsedData.type === "CHAT") {
                setChats(prev => [...prev, {
                    id: Date.now().toString(),
                    message: parsedData.message,
                    authorId: parsedData.authorId
                }]);
            }
        };

        socket.onmessage = handleMessage;
    }, [socket, id]);

    const sendMessage = () => {
        if (!socket || !currentMessage.trim()) return;

        socket.send(JSON.stringify({
            type: "CHAT",
            message: currentMessage,
            roomName: id,  
            roomId: id
        }));

        setCurrentMessage("");
    };

    return (
        <div>
            <div>
                {chats.map((chat, index) => (
                    <div key={chat.id || index}>
                        {chat.message}
                    </div>
                ))}
            </div>
            <div>
                <input
                    onChange={handleCurrentMessage}
                    value={currentMessage}
                    name="currentMessage"
                    type="text"
                    placeholder="Enter Message"
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()} // ← Add Enter key support
                />
                <button onClick={sendMessage}>Send</button>
            </div>
        </div>
    );
}