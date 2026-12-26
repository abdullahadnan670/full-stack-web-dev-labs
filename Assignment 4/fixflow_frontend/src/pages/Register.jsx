import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setError('');
    try {
      await api('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      alert('Account created. Please login.'); navigate('/login');
    } catch (err) { setError(err.message); }
  }
  return <main className="auth-page"><form className="panel auth-card" onSubmit={submit}>
    <h1>Create requester account</h1>{error && <p className="error">{error}</p>}
    <label>Full name<input required minLength="2" value={form.fullName} onChange={e => setForm({...form, fullName:e.target.value})}/></label>
    <label>Email<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/></label>
    <label>Password<input required type="password" minLength="8" value={form.password} onChange={e => setForm({...form, password:e.target.value})}/></label>
    <button>Create account</button><p className="small"><Link to="/login">Back to login</Link></p>
  </form></main>;
}
