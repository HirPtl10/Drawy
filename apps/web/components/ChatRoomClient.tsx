"use client";
import { useEffect, useState } from "react";
import { useSocket } from "../hooks/useSocket";

interface Chat {
    id?: string;
    message: string;
    authorId?: string;
    username: string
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
        const subscribe = () => {
            socket.send(JSON.stringify({
                type: "SUBSCRIBE",
                roomId: id
            }));
        };

        if (socket.readyState === WebSocket.OPEN) {
            subscribe();
        } else {
            socket.addEventListener("open", subscribe);
        }

        const handleMessage = (event: MessageEvent) => {
            const parsedData = JSON.parse(event.data);

            if (parsedData.type === "CHAT") {
                setChats(prev => [...prev, {
                    id: Date.now().toString(),
                    message: parsedData.message,
                    authorId: parsedData.authorId,
                    username: parsedData.username
                }]);
            }
        };

        socket.addEventListener("message", handleMessage);

        return () => {
            socket.removeEventListener("open", subscribe);
            socket.removeEventListener("message", handleMessage);
        };
    }, [socket, id]);

    const sendMessage = () => {
        console.log("Send clicked");
        console.log("Socket:", socket);
        console.log("Socket state:", socket?.readyState);
        console.log("Message:", currentMessage);

        if (!socket || socket.readyState !== WebSocket.OPEN) {
            console.log("Socket is not connected");
            return;
        }

        if (!currentMessage.trim()) return;

        socket.send(JSON.stringify({
            type: "CHAT",
            message: currentMessage,
            roomId: id
        }));

        console.log("Message sent!");

        setCurrentMessage("");
    };

    return (
        <main className="chat-shell"><header className="chat-header"><div className="eyebrow">Room</div><h1>Shared conversation</h1></header><div className="chat-messages">
                {chats.map((chat, index) => (
                    <div className="chat-message" key={chat.id || index}><strong>{chat.username}</strong><span>{chat.message}</span>
                    </div>
                ))}
            </div>
            <div className="chat-compose">
                <input
                    onChange={handleCurrentMessage}
                    value={currentMessage}
                    className="field" name="currentMessage"
                    type="text"
                    placeholder="Enter Message"
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            sendMessage();
                        }
                    }}
                />
                <button className="button" onClick={sendMessage}>Send</button>
            </div>
        </main>
    );
}
