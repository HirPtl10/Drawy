"use client";

import { useState } from "react";
import { setDefaultHighWaterMark } from "stream";
import { useRouter } from "next/navigation";

export default function SignUp() {
    const router = useRouter();
    let [data, setData] = useState({
        username: "",
        email: "",
        password: ""
    })

    function handleChange(e) {
        let name = e.target.name;
        let value = e.target.value;
        setData({
            ...data,
            [name]: value
        })
    } 

    async function handleSubmittion() {
       try {
  console.log("Sending req to the route");

  const res = await fetch("http://localhost:3002/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" }, 
    body: JSON.stringify({
      username: data.username,
      password: data.password,
      email: data.email
    })
  });

  if (!res.ok) {
    throw new Error("Server returned an error");
  } else {
    router.push("/login");
  }

  const result = await res.json();
  console.log("Success:", result);

} catch (err) {
  console.error("Error sending request:", err);
}
    }
    return (
        <div>
            <input placeholder="Username" value={data.username} type="text" onChange={handleChange} name="username"></input>
            <input placeholder="email" value={data.email} type="email" onChange={handleChange} name="email"></input>
            <input placeholder="Password" value={data.password} type="password" onChange={handleChange} name="password"></input>
            <button onClick={handleSubmittion}>Signup</button>

        </div>
    )
}