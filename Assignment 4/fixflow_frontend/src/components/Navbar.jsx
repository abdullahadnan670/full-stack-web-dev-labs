import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return <header className="navbar">
    <Link className="brand" to="/">FixFlow</Link>
    <nav><Link to="/">Dashboard</Link><Link to="/requests">Requests</Link></nav>
    <div className="nav-user">
      <span>{user?.fullName} ({user?.role})</span>
      <button className="secondary" onClick={handleLogout}>Logout</button>
    </div>
  </header>;
}
