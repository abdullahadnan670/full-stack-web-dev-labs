import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function CreateRequest() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title:'', description:'', categoryId:'', building:'', room:'', priority:'MEDIUM' });
  useEffect(() => { api('/categories').then(setCategories).catch(e=>setError(e.message)); }, []);
  async function submit(e) {
    e.preventDefault(); setError('');
    try {
      await api('/requests', { method:'POST', body:JSON.stringify({...form, categoryId:Number(form.categoryId)}) });
      navigate('/requests');
    } catch (e) { setError(e.message); }
  }
  return <main className="container narrow"><div className="page-heading"><div><h1>Create Request</h1><p>Submit a new campus maintenance issue.</p></div></div>
    <form className="panel form-grid" onSubmit={submit}>
      {error && <p className="error full">{error}</p>}
      <label className="full">Title<input required minLength="5" maxLength="100" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
      <label className="full">Description<textarea required minLength="20" maxLength="1000" rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label>Category<select required value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})}><option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>LOW</option><option>MEDIUM</option><option>HIGH</option></select></label>
      <label>Building<input required value={form.building} onChange={e=>setForm({...form,building:e.target.value})}/></label>
      <label>Room<input required value={form.room} onChange={e=>setForm({...form,room:e.target.value})}/></label>
      <div className="full form-actions"><button type="submit">Submit Request</button><button type="button" className="secondary" onClick={()=>navigate('/requests')}>Cancel</button></div>
    </form>
  </main>;
}
