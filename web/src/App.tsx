import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import StatusPage from './pages/StatusPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminDashboard } from './pages/AdminDashboard';
import { CompetitionWizardPage } from './pages/CompetitionWizardPage';
import { LandingPage } from './pages/LandingPage';
import { Header } from './components/Header';
import { ExploreCompetitionsPage } from './pages/ExploreCompetitionsPage';
import { ParticipantDashboard } from './pages/ParticipantDashboard';
import { CompetitionDetailPage } from './pages/CompetitionDetailPage';
import { ToastContainer } from './components/ui/Toast';
import { useSubmissionSocket } from './hooks/useSubmissionSocket';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { CompetitionMasterListPage } from './pages/admin/CompetitionMasterListPage';


function App() {
  useSubmissionSocket();
  return (

    <Router>
      <div className="min-h-screen bg-black text-white selection:bg-blue-500/30">
        <Header />
        <ToastContainer />
        <div className="pt-16">
          <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/status" element={<StatusPage />} />
            <Route path="/competitions" element={<ExploreCompetitionsPage />} />
            <Route path="/competitions/:slug" element={<CompetitionDetailPage />} />
            <Route path="/dashboard" element={<ParticipantDashboard />} />
            
            {/* Admin & Organizer Routes */}
            <Route element={<ProtectedRoute allowedRoles={['super_admin', 'organizer']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/competitions" element={<CompetitionMasterListPage />} />
              <Route path="/admin/competitions/new" element={<CompetitionWizardPage />} />
            </Route>
            
            {/* Super Admin Only Routes */}
            <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
              <Route path="/admin/users" element={<UserManagementPage />} />
            </Route>
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App;
