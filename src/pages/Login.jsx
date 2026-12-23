
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../Auth.css';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email, password });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

 
return (
  <div className="auth-page">
    <div className="auth-card">

      <h1 className="auth-heading">Welcome Back!</h1>

      <p className="auth-subtitle">
        Login to your Talabat account and enjoy your favourite food.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>

        <div className="auth-field">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="auth-field">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p className="auth-error">{error}</p>}

        <button
          className="auth-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting ? 'Logging in...' : 'Login'}
        </button>

      </form>

      <p className="auth-footer">
        Don't have an account? <Link to="/register">Register</Link>
      </p>

    </div>
  </div>
);

}

export default Login;
