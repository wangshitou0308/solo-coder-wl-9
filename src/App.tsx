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
import { type Permission } from '@/types';
import { ToastProvider } from '@/components/ui/Toast';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PermissionRoute({ permission, children }: { permission: Permission; children: React.ReactNode }) {
  const { hasPermission } = useAuthStore();
  if (!hasPermission(permission)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function Forbidden() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-300 mb-4">403</h1>
        <p className="text-gray-500 mb-6">您没有权限访问此页面</p>
        <a href="/" className="text-blue-500 hover:underline">返回首页</a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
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
          <Route path="/announcements" element={<PermissionRoute permission="view_announcements"><AnnouncementList /></PermissionRoute>} />
          <Route path="/announcements/:id" element={<PermissionRoute permission="view_announcements"><AnnouncementDetail /></PermissionRoute>} />
          <Route path="/roster" element={<PermissionRoute permission="view_roster"><RosterList /></PermissionRoute>} />
          <Route path="/roster/:id" element={<PermissionRoute permission="view_roster"><EmployeeDetail /></PermissionRoute>} />
          <Route path="/business-trip" element={<PermissionRoute permission="view_business_trip"><BusinessTripList /></PermissionRoute>} />
          <Route path="/business-trip/new" element={<PermissionRoute permission="view_business_trip"><BusinessTripForm /></PermissionRoute>} />
          <Route path="/business-trip/:id" element={<PermissionRoute permission="view_business_trip"><BusinessTripDetail /></PermissionRoute>} />
          <Route path="/social-insurance" element={<PermissionRoute permission="view_social_insurance"><SocialInsurance /></PermissionRoute>} />
          <Route path="/social-insurance/apply" element={<PermissionRoute permission="view_social_insurance"><SocialInsuranceApply /></PermissionRoute>} />
          <Route path="/onboarding" element={<PermissionRoute permission="view_onboarding"><OnboardingList /></PermissionRoute>} />
          <Route path="/onboarding/:id" element={<PermissionRoute permission="view_onboarding"><OnboardingDetail /></PermissionRoute>} />
          <Route path="/leave" element={<PermissionRoute permission="view_leave"><LeaveList /></PermissionRoute>} />
          <Route path="/leave/new" element={<PermissionRoute permission="view_leave"><LeaveForm /></PermissionRoute>} />
          <Route path="/leave/:id" element={<PermissionRoute permission="view_leave"><LeaveDetail /></PermissionRoute>} />
          <Route path="/meeting-rooms" element={<PermissionRoute permission="view_meeting_rooms"><MeetingRoomPage /></PermissionRoute>} />
          <Route path="/knowledge-base" element={<PermissionRoute permission="view_knowledge_base"><KnowledgeBase /></PermissionRoute>} />
          <Route path="/todo-center" element={<PermissionRoute permission="view_todo_center"><TodoCenter /></PermissionRoute>} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/403" element={<Forbidden />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </ToastProvider>
  );
}
