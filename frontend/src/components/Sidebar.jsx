import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">HireMe</div>

      <div className="sidebar-user">
        <span className="sidebar-user-name">{user?.name}</span>
        <span className="sidebar-user-role">{user?.role}</span>
      </div>

      <nav className="sidebar-nav">
        {user?.role === 'student' && (
          <>
            <NavLink to="/student-dashboard">Dashboard</NavLink>
            <NavLink to="/jobs">Browse Jobs</NavLink>
            <NavLink to="/my-applications">My Applications</NavLink>
            <NavLink to="/profile">Profile</NavLink>
          </>
        )}

        {user?.role === 'recruiter' && (
          <>
            <NavLink to="/recruiter-dashboard">Dashboard</NavLink>
            <NavLink to="/profile">Profile</NavLink>
          </>
        )}
      </nav>

      <button className="sidebar-logout" onClick={logout}>
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;