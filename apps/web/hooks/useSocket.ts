"use client";
import { useEffect, useState } from "react";

export function useSocket(token: String) {
    let [socket, setSocket] = useState<WebSocket | null>(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const ws = new WebSocket(`ws://localhost:3001?token=${token}`);
        setSocket(ws);
        ws.onopen = () => {
            console.log("connected to the websocket server");
            setLoading(false);
        }
        
        ws.onclose = () => {
            setSocket(null);
        }
    }, [])

     return {
        socket,
        loading
    }
}