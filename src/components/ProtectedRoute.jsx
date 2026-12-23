import { Link, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading...</p>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 24px' }}>
        <h1>Access Denied</h1>
        <p>You don't have permission to view this page.</p>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;