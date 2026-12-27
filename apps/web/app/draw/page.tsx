"use client";

import { useEffect, useRef, useState } from "react";

export default function Draw() {
    let [rect, setRect] = useState(false);
    let [circle, setCircle] = useState(false);
    const [shapes, setShapes] = useState<Shape[]>([]);
    const shapesRef = useRef<Shape[]>([]); // ← Add this ref
    let ref = useRef(null);

    interface Rectangle {
        width: number,
        height: number,
        startX: number,
        startY: number
    }
    interface Circle {
        radius: number,
        centerX: number,
        centerY: number
    }

    interface Shape {
        type: "rect" | "circle"
        shape: Rectangle | Circle
    }

    // Keep shapesRef in sync with shapes state
    useEffect(() => {
        shapesRef.current = shapes;
    }, [shapes]);

    useEffect(() => {
        if (ref.current) {
            let canvas = ref.current;
            const ctx = canvas.getContext("2d");

            if (!ctx) return;
            let clicked = false;
            let startX;
            let startY;
            let width;
            let height;
            let radius;

            function getCanvasPoint(e) {
                const canvasRect = canvas.getBoundingClientRect();
                return {
                    x: (e.clientX - canvasRect.left) * (canvas.width / canvasRect.width),
                    y: (e.clientY - canvasRect.top) * (canvas.height / canvasRect.height),
                };
            }

            function reDraw() {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                shapesRef.current.forEach((s) => { // ← Use shapesRef.current instead of shapes
                    if (s.type === 'rect') {
                        let shape = s.shape as Rectangle;
                        ctx.strokeRect(shape.startX, shape.startY, shape.width, shape.height);
                    } else if (s.type === 'circle') {
                        let shape = s.shape as Circle;
                        ctx.beginPath();
                        ctx.arc(shape.centerX, shape.centerY, shape.radius, 0, 2 * Math.PI);
                        ctx.stroke();
                    }
                })
            }

            const handleMouseDown = (e) => {
                clicked = true;
                const point = getCanvasPoint(e);
                startX = point.x;
                startY = point.y;
            }

            const handleMouseUp = (e) => {
                if(!clicked) return;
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
                        shape: newRect
                    }
                    setShapes(prev => [...prev, finalShape]);
                } else if (circle) {
                    let newCircle = {
                        radius: Math.abs(radius),
                        centerX: startX,
                        centerY: startY
                    }
                    let finalShape = {
                        type: 'circle' as const,
                        shape: newCircle
                    }
                    setShapes(prev => [...prev, finalShape]);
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
                canvas.removeEventListener("mousedown",  handleMouseDown);
                canvas.removeEventListener("mouseup",  handleMouseUp);
                canvas.removeEventListener("mousemove",  handleMouseMove);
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
