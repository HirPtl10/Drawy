import axios from "axios";
import { cookies } from "next/headers";

type Room = {
    id: string;
    slug: string;
};

export default async function Rooms() {
    let rooms: Room[] = [];

    try {
        const cookieStore = await cookies();

        const cookieHeader = cookieStore
            .getAll()
            .map(({ name, value }) => `${name}=${value}`)
            .join("; ");

        const res = await axios.get(
            "http://localhost:3002/rooms",
            {
                headers: {
                    Cookie: cookieHeader
                }
            }
        );
        rooms = res.data.rooms;

    } catch (e) {
        console.error("Failed to fetch rooms:", e);
    }

    return (
        <main className="page-shell">
            <div className="content">
                <div className="topbar">
                    <div>
                        <div className="eyebrow">Drawy</div>
                        <h1>Your rooms</h1>
                    </div>
                </div>

                {rooms.length ? (
                    <ul className="room-list">
                        {rooms.map((r) => (
                            <li key={r.id}>
                                <a
                                    className="room-link"
                                    href={`/rooms/${r.slug}`}
                                >
                                    {r.slug}
                                </a>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="empty-state">
                        No rooms yet.
                    </div>
                )}
            </div>
        </main>
    );
}