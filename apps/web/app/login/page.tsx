"use client"

import axios from "axios";
import { useState } from "react";

export default function Login() {
    const [data, setData] = useState({
        username: "",
        password: "",
    })

    function handleChange(e) {
        e.preventDefault();
        const name = e.target.name;
        const value = e.target.value;

        setData({
            ...data, 
            [name]: value
    })
    }
    async function handleSubmittion() {
        try {
             let res = await axios.post("http://localhost:3002/signin", {
            username: data.username,
            password: data.password
        },
        {
            headers: {"Content-Type": "application/json"},
            withCredentials: true,
        })

        if(!res) return;
        const token = res.data.token;
        console.log(token);
        } catch(e) {
            console.log(e);
        }
    }   
    return (
        <div>
            <input placeholder="Username" type="text" name="username" value={data.username} onChange={handleChange}></input>
            <input placeholder="password" type="password" name="password" value={data.password} onChange={handleChange}></input>
            <button onClick={handleSubmittion}>Login</button>
        </div>
    )
}