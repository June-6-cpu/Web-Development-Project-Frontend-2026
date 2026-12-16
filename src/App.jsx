import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import './App.css';

function Home() {
  const { user, logout } = useAuth();

  return (
    <div>
      <h1>Talabat</h1>
      <h2>Welcome, {user?.fullName}!</h2>
      <p>Email: {user?.email}</p>
      <p>Role: {user?.role}</p>

      <p><Link to="/cart">Go to my cart</Link></p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<ProtectedRoute />}>
        <Route index element={<Home />} />
        <Route path="cart" element={<Cart />} />
      </Route>

      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <Register />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
