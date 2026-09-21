'use client';

import { redirect } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";

export default function Home() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function handleSumbition(e: React.FormEvent) {
    e.preventDefault();

    console.log("Calling signIn...");

    const res = await signIn("credentials", {
      username,
      password,
      redirect: false
    });

    console.log(res);
    if(res?.ok) {
      redirect("/rooms");
    }
  }

  return (
    <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
      <form onSubmit={handleSumbition}>
        <input
          placeholder="login"
          value={username}
          onChange={(e)=>setUsername(e.target.value)}
        />
        <input
          placeholder="password"
          type="password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}
