import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('requester1@fixflow.edu');
  const [password, setPassword] = useState('FixFlow123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(email, password); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return <main className="auth-page"><form className="panel auth-card" onSubmit={handleSubmit}>
    <h1>Welcome to FixFlow</h1><p>Sign in to manage campus maintenance requests.</p>
    {error && <p className="error">{error}</p>}
    <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
    <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
    <button disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button>
    <p className="small">New requester? <Link to="/register">Create an account</Link></p>
    <p className="small">Demo password: FixFlow123</p>
  </form></main>;
}
