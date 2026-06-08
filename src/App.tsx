import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import AppLayout from '@/components/layout/AppLayout';
import Login from '@/pages/Login';
import Home from '@/pages/Home';
import AnnouncementList from '@/pages/announcements/AnnouncementList';
import AnnouncementDetail from '@/pages/announcements/AnnouncementDetail';
import RosterList from '@/pages/roster/RosterList';
import EmployeeDetail from '@/pages/roster/EmployeeDetail';
import BusinessTripList from '@/pages/business/BusinessTripList';
import BusinessTripForm from '@/pages/business/BusinessTripForm';
import BusinessTripDetail from '@/pages/business/BusinessTripDetail';
import SocialInsurance from '@/pages/social/SocialInsurance';
import SocialInsuranceApply from '@/pages/social/SocialInsuranceApply';
import OnboardingList from '@/pages/onboarding/OnboardingList';
import OnboardingDetail from '@/pages/onboarding/OnboardingDetail';
import LeaveList from '@/pages/leave/LeaveList';
import LeaveForm from '@/pages/leave/LeaveForm';
import LeaveDetail from '@/pages/leave/LeaveDetail';
import MeetingRoomPage from '@/pages/meeting/MeetingRoomPage';
import KnowledgeBase from '@/pages/knowledge/KnowledgeBase';
import TodoCenter from '@/pages/todo/TodoCenter';
import Profile from '@/pages/profile/Profile';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Home />} />
          <Route path="/announcements" element={<AnnouncementList />} />
          <Route path="/announcements/:id" element={<AnnouncementDetail />} />
          <Route path="/roster" element={<RosterList />} />
          <Route path="/roster/:id" element={<EmployeeDetail />} />
          <Route path="/business-trip" element={<BusinessTripList />} />
          <Route path="/business-trip/new" element={<BusinessTripForm />} />
          <Route path="/business-trip/:id" element={<BusinessTripDetail />} />
          <Route path="/social-insurance" element={<SocialInsurance />} />
          <Route path="/social-insurance/apply" element={<SocialInsuranceApply />} />
          <Route path="/onboarding" element={<OnboardingList />} />
          <Route path="/onboarding/:id" element={<OnboardingDetail />} />
          <Route path="/leave" element={<LeaveList />} />
          <Route path="/leave/new" element={<LeaveForm />} />
          <Route path="/leave/:id" element={<LeaveDetail />} />
          <Route path="/meeting-rooms" element={<MeetingRoomPage />} />
          <Route path="/knowledge-base" element={<KnowledgeBase />} />
          <Route path="/todo-center" element={<TodoCenter />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
