"use client"
import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function LoginClient(handleSumbition: any) {
    let router = useRouter()
    const [data, setData] = useState({
        username: "",
        password: "",
    })

    function handleChange(e: any) {
        e.preventDefault()
        let name = e.target.name;
        let value = e.target.value;
        setData({
            ...data,
            [name]: value
        })
    }

    async function handleSubmition(e: any) {
        console.log("inside handle submit")
        e.preventDefault()
        try {
            let res = await axios.post("http://localhost:3002/signin", {
                username: data.username,
                password: data.password
            },
                {
                    withCredentials: true,
                })

            if (!res) return;
            const token = res.data.token;
            console.log(res.data.message)
            router.push("/rooms")
        } catch (e) {
            console.log(e);
        }
    }

    return (
        <main className="auth-page"><form className="auth-card" onSubmit={handleSubmition}>
                <div className="eyebrow">Drawy</div><div className="brand">Welcome back</div><p>Sign in to continue to your rooms.</p><div className="form-stack"><input className="field"
                    name="username"
                    placeholder="login"
                    value={data.username}
                    onChange={handleChange}
                />
                <input className="field"
                    name="password"
                    placeholder="password"
                    type="password"
                    value={data.password}
                    onChange={handleChange}
                />
                <button className="button" type="submit">Login</button></div><div className="auth-link">New here? <a href="/signup">Create an account</a></div>
            </form></main>
    );
}
