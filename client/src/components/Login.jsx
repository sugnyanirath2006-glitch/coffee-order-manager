import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../config.js";

export default function Login() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ username: "", password: "" });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      if (isRegister) {
        setMessage({ type: "info", text: data.message });
        setIsRegister(false);
      } else {
        localStorage.setItem("js-token", data.token);
        navigate("/kitchen");
      }
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Server unreachable." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page">
      <div className="card" style={{ maxWidth: 420, margin: "0 auto" }}>
        <h2>{isRegister ? "Staff Registration" : "Staff Login"}</h2>
        <form onSubmit={submit}>
          <label>Username<input name="username" value={form.username} onChange={change} required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={change} minLength={isRegister ? 6 : undefined} required /></label>
          {message.text && <p className={message.type}>{message.text}</p>}
          <button className="btn" disabled={loading}>{loading ? "Please wait…" : isRegister ? "Register" : "Login"}</button>
        </form>
        <p style={{ marginTop: "1rem" }}>
          <a href="#" className="link" onClick={(e) => { e.preventDefault(); setIsRegister(!isRegister); setMessage({ type: "", text: "" }); }}>
            {isRegister ? "Already registered? Login" : "New staff? Register"}
          </a>
        </p>
      </div>
    </section>
  );
}
