import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './components/DashboardLayout';
import StudentDashboard from './pages/StudentDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import Jobs from './pages/Jobs';
import Profile from './pages/Profile';
import MyApplications from './pages/MyApplications';
import JobDetail from './pages/JobDetail';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { ProtectedRoute } from './components/ProtectedRoute';
import './App.css';

const App = () => {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/student-dashboard" element={<StudentDashboard />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="/my-applications" element={<MyApplications />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
          <Route element={<DashboardLayout />}>
            <Route
              path="/recruiter-dashboard"
              element={<RecruiterDashboard />}
            />
          </Route>
        </Route>

        <Route
          element={<ProtectedRoute allowedRoles={['student', 'recruiter']} />}
        >
          <Route element={<DashboardLayout />}>
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default App;
