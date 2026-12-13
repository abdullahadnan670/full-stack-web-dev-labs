import { useState } from "react";
import Modal from "./Modal.jsx";
import { API_URL } from "../config.js";

export default function Login({ onClose }) {
  const [form, setForm] = useState({ email: "", password: "" });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    alert(data.message);
    if (res.ok) onClose();
  }

  return (
    <Modal title="Account Login" icon="bi-box-arrow-in-right" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label fw-semibold">Email Address</label>
          <input name="email" value={form.email} onChange={handleChange} type="email" className="form-control" placeholder="user@example.com" required />
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold">Password</label>
          <input name="password" value={form.password} onChange={handleChange} type="password" className="form-control" placeholder="••••••••" required />
        </div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="form-check">
            <input type="checkbox" className="form-check-input" id="rememberMe" />
            <label className="form-check-label small" htmlFor="rememberMe">Remember me</label>
          </div>
          <a href="#" className="small text-decoration-none">Forgot password?</a>
        </div>
        <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold">Login</button>
      </form>
    </Modal>
  );
}
