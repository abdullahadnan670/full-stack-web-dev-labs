import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/dashboard').then(setStats).catch(e => setError(e.message)); }, []);
  const counts = stats?.countsByStatus || {};
  return <main className="container">
    <div className="page-heading"><div><h1>Dashboard</h1><p>Hello, {user?.fullName}. Your role is {user?.role}.</p></div>
      {user?.role === 'REQUESTER' && <Link className="button-link" to="/new-request">+ New Request</Link>}</div>
    {error && <p className="error">{error}</p>}
    {!stats ? <p>Loading dashboard...</p> : <>
      <section className="stats-grid">
        <article className="stat"><span>Total requests</span><strong>{stats.totalRequests ?? stats.totalAssignedRequests ?? 0}</strong></article>
        {['OPEN','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED','CANCELLED'].map(s => <article className="stat" key={s}><span>{s.replace('_',' ')}</span><strong>{counts[s] || 0}</strong></article>)}
      </section>
      {user?.role === 'DISPATCHER' && stats.technicians && <section className="panel"><h2>Technician workload</h2><div className="table-wrap"><table><thead><tr><th>Technician</th><th>Assigned</th><th>In progress</th><th>Workload</th><th>Rating</th></tr></thead><tbody>
        {stats.technicians.map(t => <tr key={t.technicianId}><td>{t.fullName}</td><td>{t.assignedCount}</td><td>{t.inProgressCount}</td><td>{t.currentWorkload}</td><td>{t.averageRating ?? 'No ratings'}</td></tr>)}
      </tbody></table></div></section>}
      <Link to="/requests" className="text-link">View all requests →</Link>
    </>}
  </main>;
}
