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
        <main className="auth-page"><div className="auth-card"><div className="eyebrow">Drawy</div><div className="brand">Create your account</div><p>Set up your account to start using shared rooms.</p><div className="form-stack"><input className="field" placeholder="Username" value={data.username} type="text" onChange={handleChange} name="username"/><input className="field" placeholder="Email" value={data.email} type="email" onChange={handleChange} name="email"/><input className="field" placeholder="Password" value={data.password} type="password" onChange={handleChange} name="password"/><button className="button" onClick={handleSubmittion}>Sign up</button></div><div className="auth-link">Already have an account? <a href="/login">Sign in</a></div></div></main>
    )
}
