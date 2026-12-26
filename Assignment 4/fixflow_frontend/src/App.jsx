import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Requests from './pages/Requests';
import CreateRequest from './pages/CreateRequest';

function PrivateLayout({ children }) {
  return <ProtectedRoute><Navbar />{children}</ProtectedRoute>;
}

export default function App() {
  const { user } = useAuth();
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/"/> : <Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/" element={<PrivateLayout><Dashboard/></PrivateLayout>}/>
    <Route path="/requests" element={<PrivateLayout><Requests/></PrivateLayout>}/>
    <Route path="/new-request" element={<PrivateLayout><CreateRequest/></PrivateLayout>}/>
    <Route path="*" element={<Navigate to="/"/>}/>
  </Routes>;
}
