import CanvasClient from "../../../components/Canvas/CanvasClient";

export default async function CanvasPage({ params }: {
    params: Promise<{id: string}>
}) {
    let id = (await params).id;
    return <CanvasClient id={id} />
}