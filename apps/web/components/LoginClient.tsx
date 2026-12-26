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
        <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
            <form onSubmit={handleSubmition}>
                <input
                    name="username"
                    placeholder="login"
                    value={data.username}
                    onChange={handleChange}
                />
                <input
                    name="password"
                    placeholder="password"
                    type="password"
                    value={data.password}
                    onChange={handleChange}
                />
                <button type="submit">Login</button>
            </form>
        </div>
    );
}