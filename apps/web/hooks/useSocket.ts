"use client";
import { useEffect, useState } from "react";

export function useSocket(token: string) {
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token) {
            console.log("No token provided");
            return;
        }

        const ws = new WebSocket(
            `ws://localhost:3001?token=${encodeURIComponent(token)}`
        );

        ws.onopen = () => {
            console.log("WEBSOCKET CONNECTED");
            setLoading(false);
        };

        ws.onmessage = (event) => {
            console.log("SERVER MESSAGE:", event.data);
        };

        ws.onerror = (event) => {
            console.error("WEBSOCKET ERROR:", event);
        };

        ws.onclose = (event) => {
            console.log("WEBSOCKET CLOSED");
            console.log("Close code:", event.code);
            console.log("Reason:", event.reason);

            setLoading(false);
        };

        setSocket(ws);

        return () => {
            ws.close();
        };
    }, [token]);

    return { socket, loading };
}