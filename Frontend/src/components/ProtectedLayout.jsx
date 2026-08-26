import { Navigate, Outlet } from 'react-router-dom';
import { getLoggedUser } from '../api';
import Sidebar from './Sidebar';

export default function ProtectedLayout() {
  const user = getLoggedUser();

  // If user is not logged in, redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout animate-fade-in">
      <Sidebar />
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}