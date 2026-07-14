
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import Banking from './pages/Banking';
import CSC from './pages/CSC';
import LIC from './pages/LIC';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/customers" element={
              <ProtectedRoute>
                <Customers />
              </ProtectedRoute>
            } />
            <Route path="/employees" element={
              <ProtectedRoute adminOnly={true}>
                <Employees />
              </ProtectedRoute>
            } />
            <Route path="/attendance" element={
              <ProtectedRoute adminOnly={true}>
                <Attendance />
              </ProtectedRoute>
            } />
            <Route path="/banking" element={
              <ProtectedRoute>
                <Banking />
              </ProtectedRoute>
            } />
            <Route path="/csc" element={
              <ProtectedRoute>
                <CSC />
              </ProtectedRoute>
            } />
            <Route path="/lic" element={
              <ProtectedRoute>
                <LIC />
              </ProtectedRoute>
            } />
            <Route path="/reports" element={
              <ProtectedRoute adminOnly={true}>
                <Reports />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
          </Routes>
          <footer className="app-footer">
            <span>Developed by </span>
            <a
              href="https://www.linkedin.com/in/sayaib/"
              target="_blank"
              rel="noreferrer"
            >
              Sayaib Sarkar
            </a>
          </footer>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
