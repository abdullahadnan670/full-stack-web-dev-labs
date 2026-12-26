import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Requests() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [techIds, setTechIds] = useState({});
  const [notes, setNotes] = useState({});
  const [ratings, setRatings] = useState({});
  async function load() {
    try {
      const [r, c] = await Promise.all([api('/requests?limit=50'), api('/categories')]);
      setItems(r.items || []); setCategories(c || []); setError('');
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);
  async function action(id, endpoint, body) {
    try { await api(`/requests/${id}/${endpoint}`, { method:'POST', body: body ? JSON.stringify(body) : undefined }); await load(); }
    catch (e) { setError(e.message); }
  }
  const categoryName = id => categories.find(c => c.id === id)?.name || `Category ${id}`;
  return <main className="container">
    <div className="page-heading"><div><h1>Service Requests</h1><p>Track and manage maintenance requests.</p></div>
      {user?.role === 'REQUESTER' && <Link className="button-link" to="/new-request">+ New Request</Link>}</div>
    {error && <p className="error">{error}</p>}
    <section className="panel table-wrap"><table><thead><tr><th>ID</th><th>Title</th><th>Category</th><th>Location</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {items.map(r => <tr key={r.id}><td>#{r.id}</td><td><strong>{r.title}</strong><div className="muted">{r.description}</div>{r.resolutionNote && <div className="muted"><strong>Resolution:</strong> {r.resolutionNote}</div>}</td><td>{categoryName(r.categoryId)}</td><td>{r.building}, {r.room}</td><td>{r.priority}</td><td><span className="status">{r.status}</span></td><td className="actions">
        {user?.role === 'DISPATCHER' && r.status === 'OPEN' && <><input aria-label="Technician ID" className="tiny-input" type="number" min="1" value={techIds[r.id] ?? '3'} onChange={e=>setTechIds({...techIds,[r.id]:e.target.value})}/><button onClick={()=>action(r.id,'assign',{technicianId:Number(techIds[r.id] ?? '3')})}>Assign</button></>}
        {user?.role === 'TECHNICIAN' && r.status === 'ASSIGNED' && <button onClick={()=>action(r.id,'start')}>Start</button>}
        {user?.role === 'TECHNICIAN' && r.status === 'IN_PROGRESS' && <><input className="tiny-input note-input" placeholder="Resolution note (20+ chars)" value={notes[r.id] || ''} onChange={e=>setNotes({...notes,[r.id]:e.target.value})}/><button onClick={()=>action(r.id,'resolve',{resolutionNote:notes[r.id] || ''})}>Resolve</button></>}
        {user?.role === 'REQUESTER' && r.status === 'RESOLVED' && <><button onClick={()=>action(r.id,'close')}>Close</button><input className="tiny-input note-input" placeholder="Reopen reason (10+ chars)" value={notes[r.id] || ''} onChange={e=>setNotes({...notes,[r.id]:e.target.value})}/><button className="danger" onClick={()=>action(r.id,'reopen',{reason:notes[r.id] || ''})}>Reopen</button></>}
        {user?.role === 'REQUESTER' && r.status === 'OPEN' && <button className="danger" onClick={()=>action(r.id,'cancel')}>Cancel</button>}
        {user?.role === 'REQUESTER' && r.status === 'CLOSED' && <><input aria-label="Rating" className="tiny-input" type="number" min="1" max="5" value={ratings[r.id] ?? '5'} onChange={e=>setRatings({...ratings,[r.id]:e.target.value})}/><input className="tiny-input note-input" placeholder="Feedback comment" value={notes[r.id] || ''} onChange={e=>setNotes({...notes,[r.id]:e.target.value})}/><button onClick={()=>action(r.id,'feedback',{rating:Number(ratings[r.id] ?? '5'),...(notes[r.id]?.trim()?{comment:notes[r.id].trim()}:{})})}>Rate</button></>}
        {!((user?.role==='DISPATCHER'&&r.status==='OPEN')||(user?.role==='TECHNICIAN'&&['ASSIGNED','IN_PROGRESS'].includes(r.status))||(user?.role==='REQUESTER'&&['RESOLVED','OPEN','CLOSED'].includes(r.status))) && <span className="muted">—</span>}
      </td></tr>)}
      {items.length===0 && <tr><td colSpan="7">No requests found.</td></tr>}
    </tbody></table></section>
  </main>;
}
