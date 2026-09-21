import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export default async function Rooms() {

  let rooms = [];

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    const res = await fetch("http://localhost:3002/rooms", {
      method: "GET",
      headers: {
        Authorization: `${token}`,
      },
      cache: "no-store"
    });

    const data = await res.json();
    rooms = data.rooms;
  } catch (e) {
    console.log("Error fetching rooms:", e);
  }

  return (
    <div>
      <h1>Rooms</h1>
      <ul>
        {rooms?.map((r) => (
          <li key={r.id}><a href={`http://localhost:3000/rooms/${r.slug}`}>{r.slug}</a></li>
        ))}
      </ul>
    </div>
  );
}
