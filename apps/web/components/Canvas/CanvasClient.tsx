// export default function CanvasClient({id, shapes}: {id: string, shapes: any}) {
//     return <main className="canvas-detail"><div className="canvas-detail-bar"><a href="/canvas" className="back-link">← Canvases</a><h1>{id}</h1></div><section className="canvas-placeholder">Canvas workspace</section></main>
// }
"use client";

import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useSocket } from "../../hooks/useSocket";

export default function CanvasClient({ canvasId, oldShapes, token }: { canvasId: string, oldShapes: any, token: string }) {
    let [rect, setRect] = useState(false);
    let [circle, setCircle] = useState(false);
    const [shapes, setShapes] = useState<Shape[]>(oldShapes);
    const shapesRef = useRef<Shape[]>([]);
    let ref = useRef(null);
    const { socket } = useSocket(token);

    type Shape = {
        id?: string,
        canvasId: string,
        type: string,
        x: number,
        y: number,
        radius?: number
        width?: number,
        height?: number
        properties?: any
    }

    useEffect(() => {
        if (!socket) return;
        const subscribe = () => {
            socket.send(JSON.stringify({
                type: "SUBSCRIBE_CANVAS",
                canvasId: canvasId
            }));
        };

        if (socket.readyState === WebSocket.OPEN) {
            subscribe();
        } else {
            socket.addEventListener("open", subscribe);
        }

        const handleMessage = (event: MessageEvent) => {
            const parsedData = JSON.parse(event.data);

            if (parsedData.type === "DRAW" && parsedData.payload.type === "rect") {
                setShapes(prev => [...prev, {
                    canvasId: canvasId,
                    x: parsedData.payload.x,
                    y: parsedData.payload.y,
                    height: parsedData.payload.height,
                    width: parsedData.payload.width,
                    type: parsedData.payload.type,
                }]);
            }

            if (parsedData.type === "DRAW" && parsedData.payload.type === "circle") {
                setShapes(prev => [...prev, {
                    canvasId: canvasId,
                    x: parsedData.payload.x,
                    y: parsedData.payload.y,
                    radius: parsedData.payload.radius,
                    type: parsedData.payload.type,
                }]);
            }
        };

        socket.addEventListener("message", handleMessage);

        return () => {
            socket.removeEventListener("open", subscribe);
            socket.removeEventListener("message", handleMessage);
        };
    }, [socket, canvasId]);

    const sendMessage = (currShape: any) => {
        console.log("Send clicked");
        console.log("Socket:", socket);
        console.log("Socket state:", socket?.readyState);

        if (!socket || socket.readyState !== WebSocket.OPEN) {
            console.log("Socket is not connected");
            return;
        }

        if (currShape.type === "rect") {
            socket.send(JSON.stringify({
                type: "DRAW",
                canvasId: canvasId,
                payload: {
                    type: "rect",
                    x: currShape.x,
                    y: currShape.y,
                    height: currShape.height,
                    width: currShape.width,
                }
            }));
        } else if(currShape.type === "circle") {
            socket.send(JSON.stringify({
                type: "DRAW",
                canvasId: canvasId,
                payload: {
                    type: "circle",
                    x: currShape.x,
                    y: currShape.y,
                    radius: currShape.radius,
                }
            }));
        }
    };

    useEffect(() => {
        if (ref.current) {
            const canvas = ref.current;
            const ctx = canvas.getContext("2d");

            if (!ctx) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            shapes.forEach((s) => {
                if (s.type === "rect") {
                    ctx.strokeRect(s.x, s.y, s.width!, s.height!);
                } else if (s.type === "circle") {
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, s.radius!, 0, 2 * Math.PI);
                    ctx.stroke();
                }
            });
        }
    }, [shapes]);

    useEffect(() => {
        shapesRef.current = shapes;
    }, [shapes]);

    useEffect(() => {
        if (ref.current) {
            let canvas = ref.current;
            const ctx = canvas.getContext("2d");

            if (!ctx) return;
            let clicked = false;
            let startX: number;
            let startY: number;
            let width: number;
            let height: number;
            let radius: number;

            function getCanvasPoint(e) {
                const canvasRect = canvas.getBoundingClientRect();
                return {
                    x: (e.clientX - canvasRect.left) * (canvas.width / canvasRect.width),
                    y: (e.clientY - canvasRect.top) * (canvas.height / canvasRect.height),
                };
            }

            function reDraw() {
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                shapesRef.current.forEach((s) => {
                    if (s.type === 'rect') {
                        ctx.strokeRect(s.x, s.y, s.width!, s.height!);
                    }
                    else if (s.type === 'circle') {
                        ctx.beginPath();
                        ctx.arc(s.x, s.y, s.radius!, 0, 2 * Math.PI);
                        ctx.stroke();
                    }
                });
            }

            const handleMouseDown = (e) => {
                clicked = true;
                const point = getCanvasPoint(e);
                startX = point.x;
                startY = point.y;
            }

            const handleMouseUp = async (e) => {
                if (!clicked) return;
                clicked = false;
                if (rect) {
                    let newRect = {
                        width: width,
                        height: height,
                        startX: startX,
                        startY: startY,
                    }
                    let finalShape = {
                        type: "rect" as const,
                        width: width,
                        height: height,
                        x: startX,
                        y: startY
                    }
                    sendMessage(finalShape);
                    // setShapes(prev => [...prev, finalShape]);
                    // let res = await axios.post(`http://localhost:3002/createShape/${canvasId}`, {
                    //     type: "rect",
                    //     width: width,
                    //     height: height,
                    //     x: startX,
                    //     y: startY
                    // }, { withCredentials: true })
                } else if (circle) {
                    radius = Math.abs(radius)
                    let newCircle = {
                        radius: Math.abs(radius),
                        centerX: startX,
                        centerY: startY
                    }
                    let finalShape = {
                        type: "circle" as const,
                        radius: radius,
                        x: startX,
                        y: startY
                    }
                    // setShapes(prev => [...prev, finalShape]);
                    sendMessage(finalShape);
                    // let res = await axios.post(`http://localhost:3002/createShape/${canvasId}`, {
                    //     type: "circle",
                    //     x: startX,
                    //     y: startY,
                    //     radius: radius
                    // }, { withCredentials: true })
                }
            }

            const handleMouseMove = (e) => {
                if (clicked && rect) {
                    const point = getCanvasPoint(e);
                    width = point.x - startX;
                    height = point.y - startY;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    reDraw();
                    ctx.strokeRect(startX, startY, width, height);
                } else if (clicked && circle) {
                    const point = getCanvasPoint(e);
                    radius = point.x - startX;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    reDraw();
                    ctx.beginPath();
                    ctx.arc(startX, startY, Math.abs(radius), 0, 2 * Math.PI);
                    ctx.stroke();
                }
            }
            canvas.addEventListener("mousedown", handleMouseDown);
            canvas.addEventListener("mouseup", handleMouseUp);
            canvas.addEventListener("mousemove", handleMouseMove);
            // Cleanup event listeners
            return () => {
                canvas.removeEventListener("mousedown", handleMouseDown);
                canvas.removeEventListener("mouseup", handleMouseUp);
                canvas.removeEventListener("mousemove", handleMouseMove);
            };
        }
    }, [rect, circle]) // Keep dependencies as they are

    return (
        <main className="draw-page"><div className="draw-toolbar"><h1>Canvas</h1>
            <button className="tool-button" onClick={() => { setRect(true); setCircle(false); }}>Rectangle</button>
            <button className="tool-button" onClick={() => { setCircle(true); setRect(false); }}>Circle</button></div><canvas className="draw-canvas" ref={ref} width={2000} height={700}>
            </canvas>
        </main>
    )
}
