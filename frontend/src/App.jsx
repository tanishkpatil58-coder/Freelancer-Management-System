import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/useAuthStore';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import FreelancerDashboard from './pages/FreelancerDashboard';
import ClientDashboard from './pages/ClientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminFreelancers from './pages/AdminFreelancers';
import AdminClients from './pages/AdminClients';
import AdminClientProfile from './pages/AdminClientProfile';
import AdminFreelancerProfile from './pages/AdminFreelancerProfile';
import WorkLogs from './pages/WorkLogs';
import Payments from './pages/Payments';
import Messages from './pages/Messages';
import Settings from './pages/Settings';
import FreelancerProfile from './pages/FreelancerProfile';
import FreelancerLogs from './pages/FreelancerLogs';
import FreelancerEarnings from './pages/FreelancerEarnings';
import ClientDirectory from './pages/ClientDirectory';
import AdminProjects from './pages/AdminProjects';

const ProtectedRoute = ({ children, roles }) => {
    const { user } = useAuthStore();
    
    if (!user) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
    
    return <Layout>{children}</Layout>;
};

const DashboardRouter = () => {
    const { user } = useAuthStore();
    if (!user) return <Navigate to="/login" replace />;

    switch (user.role) {
        case 'ADMIN':
            return <AdminDashboard />;
        case 'CLIENT':
            return <ClientDashboard />;
        case 'FREELANCER':
        default:
            return <FreelancerDashboard />;
    }
};

function App() {
    // Theme application logic removed for forced light theme


    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Auth />} />
                <Route path="/signup" element={<Auth />} />
                
                <Route path="/" element={<ProtectedRoute><DashboardRouter /></ProtectedRoute>} />
                <Route path="/freelancer-dashboard" element={<ProtectedRoute roles={['FREELANCER']}><FreelancerDashboard /></ProtectedRoute>} />
                <Route path="/client-dashboard" element={<ProtectedRoute roles={['CLIENT']}><ClientDashboard /></ProtectedRoute>} />
                <Route path="/admin-dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/freelancers" element={<ProtectedRoute roles={['ADMIN']}><AdminFreelancers /></ProtectedRoute>} />
                <Route path="/admin/freelancers/:id" element={<ProtectedRoute roles={['ADMIN']}><AdminFreelancerProfile /></ProtectedRoute>} />
                <Route path="/admin/clients" element={<ProtectedRoute roles={['ADMIN']}><AdminClients /></ProtectedRoute>} />
                <Route path="/admin/clients/:id" element={<ProtectedRoute roles={['ADMIN']}><AdminClientProfile /></ProtectedRoute>} />
                <Route path="/projects" element={<ProtectedRoute roles={['ADMIN', 'CLIENT']}><AdminProjects /></ProtectedRoute>} />
                <Route path="/my-profile" element={<ProtectedRoute roles={['FREELANCER']}><FreelancerProfile /></ProtectedRoute>} />
                <Route path="/my-logs" element={<ProtectedRoute roles={['FREELANCER']}><FreelancerLogs /></ProtectedRoute>} />
                <Route path="/my-earnings" element={<ProtectedRoute roles={['FREELANCER']}><FreelancerEarnings /></ProtectedRoute>} />
                <Route path="/directory" element={<ProtectedRoute roles={['CLIENT']}><ClientDirectory /></ProtectedRoute>} />
                <Route path="/worklogs" element={<ProtectedRoute><WorkLogs /></ProtectedRoute>} />
                <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
                <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
