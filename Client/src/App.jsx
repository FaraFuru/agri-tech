import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import AdminConsolePage from './pages/AdminConsolePage';
import AuthPage from './pages/AuthPage';
import BookingsPage from './pages/BookingsPage';
import CropGuidesPage from './pages/CropGuidesPage';
import CropsPage from './pages/CropsPage';
import DashboardPage from './pages/DashboardPage';
import ExpertStudioPage from './pages/ExpertStudioPage';
import FarmsPage from './pages/FarmsPage';
import ForumPage from './pages/ForumPage';
import LandingPage from './pages/LandingPage';
import MarketplacePage from './pages/MarketplacePage';
import PestAlertsPage from './pages/PestAlertsPage';
import SoilLabPage from './pages/SoilLabPage';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm font-semibold text-emerald-800">
        Loading AgriTech workspace...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/crop-guides" element={<CropGuidesPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/pest-alerts" element={<PestAlertsPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farms"
            element={
              <ProtectedRoute>
                <FarmsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crops"
            element={
              <ProtectedRoute>
                <CropsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/soil-lab"
            element={
              <ProtectedRoute>
                <SoilLabPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forum"
            element={
              <ProtectedRoute>
                <ForumPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/expert"
            element={
              <ProtectedRoute roles={['expert', 'admin']}>
                <ExpertStudioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminConsolePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
          <AppRoutes />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

