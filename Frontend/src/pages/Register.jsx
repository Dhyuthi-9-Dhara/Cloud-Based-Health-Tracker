import { HeartPulse, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../api';

const specializations = [
  { value: 'GENERAL_PHYSICIAN', label: 'General Physician' },
  { value: 'CARDIOLOGIST', label: 'Cardiologist' },
  { value: 'DERMATOLOGIST', label: 'Dermatologist' },
  { value: 'NEUROLOGIST', label: 'Neurologist' },
  { value: 'ORTHOPEDIC', label: 'Orthopedic' },
  { value: 'PEDIATRICIAN', label: 'Pediatrician' },
  { value: 'GYNECOLOGIST', label: 'Gynecologist' },
  { value: 'ENT_SPECIALIST', label: 'ENT Specialist' },
  { value: 'OPHTHALMOLOGIST', label: 'Ophthalmologist' },
  { value: 'PSYCHIATRIST', label: 'Psychiatrist' },
  { value: 'ENDOCRINOLOGIST', label: 'Endocrinologist' },
  { value: 'GASTROENTEROLOGIST', label: 'Gastroenterologist' },
  { value: 'PULMONOLOGIST', label: 'Pulmonologist' },
  { value: 'NEPHROLOGIST', label: 'Nephrologist' },
  { value: 'UROLOGIST', label: 'Urologist' },
];

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('PATIENT');
  const [specialization, setSpecialization] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await authService.register({
        username,
        email,
        password,
        role,
        specialization: role === 'DOCTOR' ? specialization : null,
      });

      if (user.role === 'DOCTOR') {
        navigate('/doctor-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Registration failed:', err);
      setError(
        err.response?.data?.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card animate-fade-in">
        <div className="auth-logo">
          <HeartPulse size={36} style={{ color: '#2563eb' }} />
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

        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">
          Register for HealthCloud access
        </p>

        {error && (
          <div className="error-banner">{error}</div>
        )}

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <div style={{ position: 'relative' }}>
              <User
                size={16}
                style={{
                  color: 'var(--text-light)',
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="text"
                className="input-control"
                style={{ paddingLeft: '40px' }}
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                style={{
                  color: 'var(--text-light)',
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="email"
                className="input-control"
                style={{ paddingLeft: '40px' }}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Register As</label>
            <select
              className="input-control"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                if (e.target.value !== 'DOCTOR') {
                  setSpecialization('');
                }
              }}
              disabled={loading}
            >
              <option value="PATIENT">Patient</option>
              <option value="DOCTOR">Doctor</option>
            </select>
          </div>

          {role === 'DOCTOR' && (
            <div className="form-group">
              <label className="form-label">Specialization</label>
              <select
                className="input-control"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                required
                disabled={loading}
              >
                <option value="">Select specialization</option>
                {specializations.map((spec) => (
                  <option key={spec.value} value={spec.value}>
                    {spec.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{
                  color: 'var(--text-light)',
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="password"
                className="input-control"
                style={{ paddingLeft: '40px' }}
                placeholder="Choose a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px' }}
            disabled={
              loading ||
              (role === 'DOCTOR' && !specialization)
            }
          >
            {loading ? 'Creating account...' : 'Register'}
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
          Already have an account?{' '}
          <Link
            to="/login"
            style={{
              color: 'var(--primary)',
              fontWeight: '600',
              textDecoration: 'none',
            }}
          >
            Sign In here
          </Link>
        </p>
      </div>
    </div>
  );
}