import axios from "axios";
import CanvasClient from "../../../components/Canvas/CanvasClient";
import { cookies } from "next/headers";

async function getShapes(id: string) {
    let cookieStore = await cookies();
    let token = cookieStore.get("token")?.value;

    let res = await axios.get(`http://localhost:3002/getShapes/${id}`, {
        headers: {
            Cookie: `token=${token}`
        }
    })

    let shapes = res.data

    return shapes;
}
export default async function CanvasPage({ params }: {
    params: Promise<{id: string}>
}) {
    let id = (await params).id;
    let shapes = await getShapes(id);
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        throw new Error("Unauthorized");
    }
    return <CanvasClient canvasId={id} oldShapes={shapes} token={token} />
}