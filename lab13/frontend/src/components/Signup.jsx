import { useState } from "react";
import Modal from "./Modal.jsx";
import { API_URL } from "../config.js";

export default function Signup({ onClose }) {
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    const payload = json.data ?? json;
    alert(payload.message || json.message);
    if (res.ok) onClose();
  }

  return (
    <Modal title="Create an Account" icon="bi-person-plus" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label fw-semibold">Full Name</label>
          <input name="fullName" value={form.fullName} onChange={handleChange} type="text" className="form-control" placeholder="John Doe" required />
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold">Email Address</label>
          <input name="email" value={form.email} onChange={handleChange} type="email" className="form-control" placeholder="user@example.com" required />
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold">Password</label>
          <input name="password" value={form.password} onChange={handleChange} type="password" className="form-control" placeholder="••••••••" required />
        </div>
        <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold">Register</button>
      </form>
    </Modal>
  );
}
