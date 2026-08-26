import { HeartPulse, Lock, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await authService.login({
        username,
        password,
      });

      // Redirect based on role
      if (user.role === 'DOCTOR') {
        navigate('/doctor-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Login failed:', err);
      setError(
        err.response?.data?.message ||
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card animate-fade-in">
        <div className="auth-logo">
          <HeartPulse
            size={36}
            style={{ color: '#2563eb' }}
          />
          <span
            style={{
              fontSize: '24px',
              fontWeight: '800',
              color: '#2563eb',
              fontFamily: 'var(--font-title)',
            }}
          >
            HealthCloud
          </span>
        </div>

        <h1 className="auth-title">
          Welcome Back
        </h1>
        <p className="auth-subtitle">
          Sign in to your HealthCloud account
        </p>

        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">
              Username
            </label>
            <div
              style={{
                position: 'relative',
              }}
            >
              <User
                size={16}
                style={{
                  color:
                    'var(--text-light)',
                  position:
                    'absolute',
                  left: '14px',
                  top: '50%',
                  transform:
                    'translateY(-50%)',
                }}
              />
              <input
                type="text"
                className="input-control"
                style={{
                  paddingLeft: '40px',
                }}
                placeholder="Enter your username"
                value={username}
                onChange={(e) =>
                  setUsername(
                    e.target.value
                  )
                }
                required
                disabled={loading}
              />
            </div>
          </div>

          <div
            className="form-group"
            style={{
              marginBottom: '24px',
            }}
          >
            <label className="form-label">
              Password
            </label>
            <div
              style={{
                position: 'relative',
              }}
            >
              <Lock
                size={16}
                style={{
                  color:
                    'var(--text-light)',
                  position:
                    'absolute',
                  left: '14px',
                  top: '50%',
                  transform:
                    'translateY(-50%)',
                }}
              />
              <input
                type="password"
                className="input-control"
                style={{
                  paddingLeft: '40px',
                }}
                placeholder="••••••••"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
            }}
            disabled={loading}
          >
            {loading
              ? 'Signing in...'
              : 'Sign In'}
          </button>
        </form>

        <p
          style={{
            textAlign: 'center',
            marginTop: '24px',
            fontSize: '14px',
            color: 'var(--text-muted)',
          }}
        >
          Don't have an account?{' '}
          <Link
            to="/register"
            style={{
              color: 'var(--primary)',
              fontWeight: '600',
              textDecoration: 'none',
            }}
          >
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}