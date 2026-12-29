"use client"

import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react"

export default function Canvas() {
    type Canvas = {
        id: string,
        name: string
    }
    const [name, setName] = useState<string>("");
    const [canvases, setCanvases] = useState<Canvas[]>([]);
    const router = useRouter();
    function handleChange(e) {
        let value = e.target.value;
        setName(value)
    }
    useEffect(() => {

        async function fetch() {
            try {
                let res = await axios.get('http://localhost:3002/getCanvas', { withCredentials: true })
                setCanvases(res.data)
            } catch (e) {
                console.log(e)
            }
        }

        fetch()
    }, [])
    async function handleSubmit(e) {
        e.preventDefault()
        try {
            let res = await axios.post('http://localhost:3002/createCanvas', { name: name }, { withCredentials: true })
            if (res.status == 200) {
                setCanvases(prev => [
                    ...prev,
                    {
                        name: name,
                        id: res.data.id,
                    }
                ]);
            }
            console.log(res.data)
        } catch (e) {
            console.log(e)
        }
    }
        return (
            <main className="page-shell"><div className="content canvas-list-page">
                <div className="topbar"><div><div className="eyebrow">Drawy</div><h1>Your canvases</h1><p className="section-copy">Create a workspace and start drawing.</p></div></div>
                <form className="create-canvas" onSubmit={handleSubmit}><input className="field" name="name" placeholder="Canvas name" value={name} onChange={handleChange}/><button className="button" type="submit">New canvas</button></form>
                <div className="canvas-list">
                    {
                        canvases.map((canvas) => (
                            <button className="canvas-card" key={canvas.id} onClick={() => router.push(`/canvas/${canvas.id}`)}>{canvas.name}<span>Open canvas →</span></button>
                        ))
                    }
                </div>
            </div></main>
        )
}
