import {
  Activity,
  Bell,
  Bot,
  Calendar,
  FileText,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Moon,
  Settings,
  Stethoscope,
  Sun,
} from 'lucide-react';

import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

import { authService, getLoggedUser } from '../api';

export default function Sidebar() {
  const navigate = useNavigate();
  const user = getLoggedUser();

  const initials = user
    ? user.username.slice(0, 2).toUpperCase()
    : 'U';

  const isDoctor = user?.role === 'DOCTOR';

  // =========================================================
  // DARK MODE / LIGHT MODE
  // =========================================================

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('healthcloud_theme') === 'dark';
  });

  useEffect(() => {
    const theme = darkMode ? 'dark' : 'light';

    // Apply theme to the entire application
    document.documentElement.setAttribute('data-theme', theme);

    // Save theme so it remains after refresh
    localStorage.setItem('healthcloud_theme', theme);

    // Also update body for complete global styling
    document.body.setAttribute('data-theme', theme);
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((previousMode) => !previousMode);
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">

      {/* =====================================================
          BRAND
      ====================================================== */}

      <div className="sidebar-brand">
        <HeartPulse
          size={28}
          className="sidebar-brand-icon"
        />

        <span className="sidebar-title">
          HealthCloud
        </span>
      </div>


      {/* =====================================================
          NAVIGATION
      ====================================================== */}

      <nav className="sidebar-nav">

        {isDoctor ? (
          <>
            {/* ================= DOCTOR MENU ================= */}

            <NavLink
              to="/doctor-dashboard"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Stethoscope size={18} />

              <span>
                Doctor Dashboard
              </span>
            </NavLink>


            <NavLink
              to="/notifications"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Bell size={18} />

              <span>
                Notifications
              </span>
            </NavLink>


            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Settings size={18} />

              <span>
                Settings
              </span>
            </NavLink>
          </>
        ) : (
          <>
            {/* ================= PATIENT MENU ================= */}

            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <LayoutDashboard size={18} />

              <span>
                Dashboard
              </span>
            </NavLink>


            <NavLink
              to="/records"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Activity size={18} />

              <span>
                Health Records
              </span>
            </NavLink>


            <NavLink
              to="/reports"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <FileText size={18} />

              <span>
                Medical Reports
              </span>
            </NavLink>


            <NavLink
              to="/appointments"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Calendar size={18} />

              <span>
                Appointments
              </span>
            </NavLink>


            {/* =================================================
                AI ASSISTANT
            ================================================== */}

            <NavLink
              to="/ai-assistant"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Bot size={18} />

              <span>
                AI Assistant
              </span>
            </NavLink>


            <NavLink
              to="/notifications"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Bell size={18} />

              <span>
                Notifications
              </span>
            </NavLink>


            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Settings size={18} />

              <span>
                Settings
              </span>
            </NavLink>
          </>
        )}

      </nav>


      {/* =====================================================
          SIDEBAR FOOTER
      ====================================================== */}

      <div className="sidebar-footer">


        {/* ===================================================
            DARK / LIGHT MODE TOGGLE
        ==================================================== */}

        <button
          onClick={toggleTheme}
          className="theme-toggle nav-link"
          type="button"
          aria-label={
            darkMode
              ? 'Switch to light mode'
              : 'Switch to dark mode'
          }
        >

          {/* Theme Icon */}

          <span className="theme-toggle-icon">
            {darkMode ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}
          </span>


          {/* Theme Text */}

          <span className="theme-toggle-text">
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </span>


          {/* Toggle Switch */}

          <span
            className={`theme-switch ${darkMode ? 'active' : ''
              }`}
          >
            <span className="theme-switch-circle" />
          </span>

        </button>


        {/* ===================================================
            USER PROFILE
        ==================================================== */}

        {user && (
          <div className="user-profile-badge">

            {/* Avatar */}

            <div className="avatar">
              {initials}
            </div>


            {/* USERNAME ONLY */}

            <div className="user-profile-info">
              <span className="user-profile-name">
                {user.username}
              </span>
            </div>

          </div>
        )}


        {/* ===================================================
            SIGN OUT
        ==================================================== */}

        <button
          onClick={handleLogout}
          className="nav-link sign-out-link"
          type="button"
        >
          <LogOut size={18} />

          <span>
            Sign Out
          </span>
        </button>

      </div>

    </aside>
  );
}