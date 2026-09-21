import ChatRoom from "../../../components/ChatRoom";

async function getId(slug: string) {
    let res = await fetch(`http://localhost:3002/room/${slug}`, {
        method: "GET"
    });

    if (!res.ok) {
        console.error("Failed to get room ID:", res.status);
        return slug;
    }

    let data = await res.json();
    return data.roomId;
}

export default async function RoomPage({ params }: {
    params: Promise<{ slug: string }>
}) {
    let slug = (await params).slug;
    let roomId = await getId(slug);
    return <ChatRoom id={roomId} />
}