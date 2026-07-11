
import { Link, useLocation } from 'react-router-dom';
import { useContext, useEffect, useRef } from 'react';
import AuthContext from '../context/AuthContext';
import ThemeContext from '../context/ThemeContext';
import { 
  FaHome, 
  FaUsers, 
  FaUserTie, 
  FaUniversity, 
  FaFileAlt, 
  FaShieldAlt, 
  FaChartLine, 
  FaSignOutAlt,
  FaSun,
  FaMoon,
  FaCalendarAlt,
  FaUserCircle
} from 'react-icons/fa';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user, logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const previousPathRef = useRef(location.pathname);

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: FaHome },
    { path: '/customers', label: 'Customers', icon: FaUsers },
    { path: '/employees', label: 'Employees', icon: FaUserTie, adminOnly: true },
    { path: '/attendance', label: 'Attendance', icon: FaCalendarAlt, adminOnly: true },
    { path: '/banking', label: 'Banking', icon: FaUniversity },
    { path: '/csc', label: 'CSC Services', icon: FaFileAlt },
    { path: '/lic', label: 'LIC', icon: FaShieldAlt },
    { path: '/profile', label: 'Profile', icon: FaUserCircle },
    { path: '/reports', label: 'Reports', icon: FaChartLine, adminOnly: true }
  ];

  const getProfileImageSrc = () => {
    if (!user?.profileImage) {
      return '';
    }

    if (typeof user.profileImage === 'string') {
      return user.profileImage.startsWith('data:image/') ? user.profileImage : '';
    }

    if (!user.profileImage.data) {
      return '';
    }

    if (String(user.profileImage.data).startsWith('data:image/')) {
      return user.profileImage.data;
    }

    if (!user.profileImage.contentType) {
      return '';
    }

    return `data:${user.profileImage.contentType};base64,${user.profileImage.data}`;
  };

  const profileImageSrc = getProfileImageSrc();

  // Close sidebar when route changes
  useEffect(() => {
    if (previousPathRef.current !== location.pathname) {
      onClose();
      previousPathRef.current = location.pathname;
    }
  }, [location.pathname, onClose]);

  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <h1 className="sidebar-logo">Tamanna Info Edge</h1>
        <p className="sidebar-tagline">Trusted Service, Better Solution</p>
      </div>

      <nav id="primary-navigation" className="sidebar-nav" aria-label="Primary navigation">
        {navItems
          .filter(item => !item.adminOnly || user?.role === 'admin')
          .map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                aria-current={location.pathname === item.path ? 'page' : undefined}
              >
                <Icon />
                {item.label}
              </Link>
            );
          })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {profileImageSrc ? (
              <img src={profileImageSrc} alt={`${user?.name || 'User'} profile`} />
            ) : (
              user?.name?.charAt(0) || 'U'
            )}
          </div>
          <div className="user-details">
            <h4>{user?.name}</h4>
            <p>{user?.role === 'admin' ? 'Administrator' : 'Employee'}</p>
          </div>
        </div>

        <button className="theme-toggle" onClick={toggleTheme}>
          {isDark ? <FaSun /> : <FaMoon />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>

        <button className="btn btn-secondary btn-full" onClick={logout}>
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
