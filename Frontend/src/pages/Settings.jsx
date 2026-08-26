import {
  Lock,
  LogOut,
  Mail,
  Save,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { authService, getLoggedUser } from '../api';

export default function SettingsComponent() {
  const navigate = useNavigate();
  const user = getLoggedUser();

  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // =========================================================
  // AUTHENTICATION CHECK
  // =========================================================

  if (!user) {
    return (
      <div className="page-body">
        <div
          className="panel animate-fade-in"
          style={{
            textAlign: 'center',
            padding: '50px 20px',
          }}
        >
          <Settings
            size={48}
            style={{
              margin: '0 auto 16px',
              color: 'var(--primary)',
              opacity: 0.6,
            }}
          />

          <h3
            style={{
              fontSize: '20px',
              color: 'var(--text-main)',
            }}
          >
            Authentication Required
          </h3>

          <p
            style={{
              fontSize: '14px',
              color: 'var(--text-muted)',
              marginTop: '8px',
            }}
          >
            Please sign in to access your settings.
          </p>

          <button
            className="btn btn-primary"
            style={{ marginTop: '20px' }}
            onClick={() => navigate('/login')}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // PASSWORD INPUT
  // =========================================================

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // CHANGE PASSWORD
  // =========================================================

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setMessage('');
    setMessageType('');

    // ---------------------------------------------------------
    // VALIDATE ALL FIELDS
    // ---------------------------------------------------------

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setMessage('Please fill in all password fields.');
      setMessageType('error');
      return;
    }

    // ---------------------------------------------------------
    // VALIDATE PASSWORD LENGTH
    // ---------------------------------------------------------

    if (passwordData.newPassword.length < 6) {
      setMessage(
        'New password must contain at least 6 characters.'
      );
      setMessageType('error');
      return;
    }

    // ---------------------------------------------------------
    // CONFIRM NEW PASSWORD
    // ---------------------------------------------------------

    if (
      passwordData.newPassword !==
      passwordData.confirmPassword
    ) {
      setMessage(
        'New password and confirm password do not match.'
      );
      setMessageType('error');
      return;
    }

    // ---------------------------------------------------------
    // CALL SPRING BOOT CHANGE PASSWORD API
    // ---------------------------------------------------------

    try {
      const response = await authService.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );

      // Backend returns:
      // "Password updated successfully"

      setMessage(
        response || 'Password updated successfully.'
      );

      setMessageType('success');

      // Clear password fields after successful update
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

    } catch (error) {
      console.error(
        'Change password failed:',
        error
      );

      // Backend errors are returned as text
      // such as:
      // "Current password is incorrect"
      // "User not found"
      // "New password must be different..."

      const errorMessage =
        typeof error.response?.data === 'string'
          ? error.response.data
          : error.response?.data?.message ||
          error.message ||
          'Failed to update password.';

      setMessage(errorMessage);
      setMessageType('error');
    }
  };

  // =========================================================
  // SIGN OUT
  // =========================================================

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="page-body">

      {/* =====================================================
          SETTINGS HEADER
      ====================================================== */}

      <div
        className="panel animate-fade-in"
        style={{ marginBottom: '24px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            className="stat-icon-wrapper"
            style={{
              width: '44px',
              height: '44px',
              flexShrink: 0,
            }}
          >
            <Settings size={22} />
          </div>

          <div>
            <h2
              style={{
                fontSize: '22px',
                color: 'var(--text-main)',
                margin: 0,
              }}
            >
              Settings
            </h2>

            <p
              style={{
                fontSize: '13px',
                color: 'var(--text-muted)',
                marginTop: '4px',
              }}
            >
              Manage your profile, security and account.
            </p>
          </div>
        </div>
      </div>


      {/* =====================================================
          PROFILE INFORMATION
      ====================================================== */}

      <div
        className="panel animate-fade-in"
        style={{ marginBottom: '24px' }}
      >

        <div className="panel-header">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <User
              size={20}
              style={{ color: 'var(--primary)' }}
            />

            <div>
              <h3
                style={{
                  margin: 0,
                  fontSize: '17px',
                }}
              >
                Profile Information
              </h3>

              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  marginTop: '3px',
                }}
              >
                Your account information
              </p>
            </div>
          </div>
        </div>


        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '20px',
          }}
        >

          {/* USERNAME */}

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
                  position: 'absolute',
                  left: '13px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />

              <input
                className="input-control"
                value={user.username || ''}
                disabled
                style={{
                  paddingLeft: '40px',
                  backgroundColor: 'var(--bg-main)',
                  cursor: 'not-allowed',
                }}
              />
            </div>
          </div>


          {/* EMAIL */}

          <div className="form-group">
            <label className="form-label">
              Email
            </label>

            <div
              style={{
                position: 'relative',
              }}
            >
              <Mail
                size={16}
                style={{
                  position: 'absolute',
                  left: '13px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />

              <input
                className="input-control"
                value={user.email || ''}
                disabled
                style={{
                  paddingLeft: '40px',
                  backgroundColor: 'var(--bg-main)',
                  cursor: 'not-allowed',
                }}
              />
            </div>
          </div>


          {/* ROLE */}

          <div className="form-group">
            <label className="form-label">
              Account Role
            </label>

            <input
              className="input-control"
              value={user.role || ''}
              disabled
              style={{
                backgroundColor: 'var(--bg-main)',
                cursor: 'not-allowed',
              }}
            />
          </div>


          {/* DOCTOR SPECIALIZATION */}

          {user.role === 'DOCTOR' && (
            <div className="form-group">
              <label className="form-label">
                Specialization
              </label>

              <input
                className="input-control"
                value={
                  user.specialization ||
                  'Not specified'
                }
                disabled
                style={{
                  backgroundColor: 'var(--bg-main)',
                  cursor: 'not-allowed',
                }}
              />
            </div>
          )}

        </div>

      </div>


      {/* =====================================================
          SECURITY
      ====================================================== */}

      <div
        className="panel animate-fade-in"
        style={{ marginBottom: '24px' }}
      >

        <div className="panel-header">

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <ShieldCheck
              size={20}
              style={{ color: 'var(--primary)' }}
            />

            <div>
              <h3
                style={{
                  margin: 0,
                  fontSize: '17px',
                }}
              >
                Security
              </h3>

              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  marginTop: '3px',
                }}
              >
                Manage your account password
              </p>
            </div>
          </div>

        </div>


        {!showPasswordForm ? (

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >

              <div
                className="stat-icon-wrapper"
                style={{
                  width: '40px',
                  height: '40px',
                }}
              >
                <Lock size={18} />
              </div>

              <div>

                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'var(--text-main)',
                  }}
                >
                  Password
                </div>

                <div
                  style={{
                    fontSize: '12px',
                    color: 'var(--text-muted)',
                    marginTop: '3px',
                  }}
                >
                  Keep your account secure with a strong password.
                </div>

              </div>

            </div>


            <button
              className="btn btn-primary"
              onClick={() => {
                setShowPasswordForm(true);
                setMessage('');
                setMessageType('');
              }}
            >
              <Lock size={16} />
              Change Password
            </button>

          </div>

        ) : (

          <form
            onSubmit={handleChangePassword}
            style={{
              maxWidth: '600px',
            }}
          >

            {/* CURRENT PASSWORD */}

            <div className="form-group">

              <label className="form-label">
                Current Password
              </label>

              <input
                type="password"
                name="currentPassword"
                className="input-control"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                autoComplete="current-password"
              />

            </div>


            {/* NEW PASSWORD */}

            <div className="form-group">

              <label className="form-label">
                New Password
              </label>

              <input
                type="password"
                name="newPassword"
                className="input-control"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password"
                autoComplete="new-password"
              />

            </div>


            {/* CONFIRM PASSWORD */}

            <div className="form-group">

              <label className="form-label">
                Confirm New Password
              </label>

              <input
                type="password"
                name="confirmPassword"
                className="input-control"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
                autoComplete="new-password"
              />

            </div>


            {/* MESSAGE */}

            {message && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '16px',
                  fontSize: '13px',
                  color:
                    messageType === 'success'
                      ? 'var(--color-success)'
                      : 'var(--color-danger)',
                  backgroundColor:
                    messageType === 'success'
                      ? 'rgba(16, 185, 129, 0.1)'
                      : 'rgba(239, 68, 68, 0.1)',
                  border:
                    messageType === 'success'
                      ? '1px solid rgba(16, 185, 129, 0.2)'
                      : '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                {message}
              </div>
            )}


            {/* BUTTONS */}

            <div
              style={{
                display: 'flex',
                gap: '10px',
                marginTop: '20px',
              }}
            >

              <button
                type="submit"
                className="btn btn-primary"
              >
                <Save size={16} />
                Update Password
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowPasswordForm(false);

                  setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: '',
                  });

                  setMessage('');
                  setMessageType('');
                }}
              >
                Cancel
              </button>

            </div>

          </form>

        )}

      </div>


      {/* =====================================================
          ACCOUNT
      ====================================================== */}

      <div
        className="panel animate-fade-in"
        style={{ marginBottom: '24px' }}
      >

        <div className="panel-header">

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >

            <LogOut
              size={20}
              style={{
                color: 'var(--color-danger)',
              }}
            />

            <div>

              <h3
                style={{
                  margin: 0,
                  fontSize: '17px',
                }}
              >
                Account
              </h3>

              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  marginTop: '3px',
                }}
              >
                Manage your current session
              </p>

            </div>

          </div>

        </div>


        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >

          <div>

            <div
              style={{
                fontSize: '14px',
                fontWeight: '600',
                color: 'var(--text-main)',
              }}
            >
              Sign out of HealthCloud
            </div>

            <div
              style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                marginTop: '4px',
              }}
            >
              You can sign in again anytime with your account.
            </div>

          </div>


          <button
            className="btn btn-danger"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Sign Out
          </button>

        </div>

      </div>

    </div>
  );
}