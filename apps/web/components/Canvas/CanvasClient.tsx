export default function CanvasClient({id, shapes}: {id: string, shapes: any}) {
    return <main className="canvas-detail"><div className="canvas-detail-bar"><a href="/canvas" className="back-link">← Canvases</a><h1>{id}</h1></div><section className="canvas-placeholder">Canvas workspace</section></main>
}
