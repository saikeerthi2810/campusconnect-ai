import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/common/ToastContainer';
import { StudentLayout } from './components/layout/StudentLayout';
import { CoordinatorLayout } from './components/layout/CoordinatorLayout';
import { ProductIntroPage } from './pages/ProductIntroPage';
import { LandingPage } from './pages/LandingPage';
import { StudentHome } from './pages/StudentHome';
import { GuidedDiscovery } from './pages/GuidedDiscovery';
import { SupportMapping } from './pages/SupportMapping';
import { ConsentPassport } from './pages/ConsentPassport';
import { MyRequests } from './pages/MyRequests';
import { AvailableSupport } from './pages/AvailableSupport';
import { HelpPage } from './pages/HelpPage';
import { StudentProfile } from './pages/StudentProfile';
import { CoordinatorDashboard } from './pages/CoordinatorDashboard';
import { RequestQueue } from './pages/RequestQueue';
import { HandoffHistory } from './pages/HandoffHistory';
import {
  AnalyticsPage,
  AvailabilityPage,
  DepartmentsPage,
  ReferralManagement,
  SettingsPage,
} from './pages/CoordinatorSubPages';

function LegacyStudentRedirect() {
  const { pathname, search } = useLocation();
  return <Navigate to={`/app${pathname}${search}`} replace />;
}

function LegacyCoordinatorRedirect() {
  const { pathname, search } = useLocation();
  const nextPath = pathname.replace(/^\/coordinator/, '/app/staff');
  return <Navigate to={`${nextPath}${search}`} replace />;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* New Flagship Introduction Front Page */}
            <Route path="/" element={<ProductIntroPage />} />

            {/* Existing Application Homepage */}
            <Route path="/app" element={<LandingPage />} />

            {/* Student Portal Routes */}
            <Route path="/app/student" element={<StudentLayout />}>
              <Route index element={<StudentHome />} />
              <Route path="discovery" element={<GuidedDiscovery />} />
              <Route path="mapping" element={<SupportMapping />} />
              <Route path="passport" element={<ConsentPassport />} />
              <Route path="requests" element={<MyRequests />} />
              <Route path="support" element={<AvailableSupport />} />
              <Route path="help" element={<HelpPage />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>

            {/* University Support Console Routes */}
            <Route path="/app/staff" element={<CoordinatorLayout />}>
              <Route index element={<CoordinatorDashboard />} />
              <Route path="requests" element={<RequestQueue />} />
              <Route path="referrals" element={<ReferralManagement />} />
              <Route path="departments" element={<DepartmentsPage />} />
              <Route path="availability" element={<AvailabilityPage />} />
              <Route path="handoffs" element={<HandoffHistory />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Backwards-compatible route aliases */}
            <Route path="/student/*" element={<LegacyStudentRedirect />} />
            <Route path="/student" element={<Navigate to="/app/student" replace />} />
            <Route path="/coordinator/*" element={<LegacyCoordinatorRedirect />} />
            <Route path="/coordinator" element={<Navigate to="/app/staff" replace />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
