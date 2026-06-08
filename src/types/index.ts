export type UserRole = 'admin' | 'department_head' | 'employee' | 'hr' | 'finance';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  department: string;
  avatar: string;
  employeeId: string;
}

export interface Announcement {
  id: string;
  type: 'news' | 'notice' | 'regulation';
  title: string;
  content: string;
  author: string;
  department?: string;
  isTop: boolean;
  readBy: string[];
  createdAt: string;
}

export interface Employee {
  id: string;
  name: string;
  department: string;
  position: string;
  hireDate: string;
  employeeId: string;
  education: string;
  emergencyContact: string;
  contractStart: string;
  contractEnd: string;
  avatar: string;
  phone: string;
  email: string;
  bankAccount: string;
  gender: string;
}

export interface CostItem {
  category: string;
  amount: number;
}

export interface ApprovalNode {
  role: string;
  userId: string;
  userName: string;
  status: 'pending' | 'approved' | 'rejected' | 'forwarded';
  comment?: string;
  timestamp?: string;
}

export interface SettlementReport {
  actualCost: CostItem[];
  totalActual: number;
  submittedAt: string;
}

export interface BusinessTrip {
  id: string;
  applicantId: string;
  applicantName: string;
  department: string;
  destination: string;
  departDate: string;
  returnDate: string;
  transport: string;
  reason: string;
  estimatedCost: CostItem[];
  totalEstimated: number;
  approvalChain: ApprovalNode[];
  status: 'pending' | 'approved' | 'rejected' | 'settled';
  settlement?: SettlementReport;
  createdAt: string;
}

export interface SocialInsuranceApplication {
  id: string;
  applicantId: string;
  applicantName: string;
  department: string;
  type: 'base_adjustment' | 'fund_ratio' | 'commercial_insurance';
  detail: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewComment?: string;
  createdAt: string;
}

export interface SocialInsuranceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string;
  socialBase: number;
  personalSocial: number;
  companySocial: number;
  fundBase: number;
  personalFund: number;
  companyFund: number;
}

export interface OnboardingSubTask {
  category: 'IT' | '行政' | '财务' | '部门';
  description: string;
  assignee: string;
  completed: boolean;
}

export interface OnboardingTask {
  id: string;
  employeeName: string;
  department: string;
  position: string;
  startDate: string;
  tasks: OnboardingSubTask[];
  contractSigned: boolean;
  handbookConfirmed: boolean;
  materials: string[];
  status: 'in_progress' | 'completed';
}

export interface LeaveApplication {
  id: string;
  applicantId: string;
  applicantName: string;
  department: string;
  type: 'annual' | 'personal' | 'sick' | 'marriage' | 'maternity' | 'overtime';
  startDate: string;
  endDate: string;
  isHalfDay: boolean;
  reason: string;
  attachment?: string;
  approvalChain: ApprovalNode[];
  status: 'pending' | 'approved' | 'rejected';
  remainingAnnualLeave?: number;
  createdAt: string;
}

export interface Reservation {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
}

export interface MeetingRoom {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
  location: string;
  reservations: Reservation[];
}

export interface Asset {
  id: string;
  name: string;
  type: string;
  status: 'available' | 'borrowed';
  borrower?: string;
  borrowDate?: string;
  returnDate?: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  category: string;
  content: string;
  type: 'document' | 'manual' | 'video';
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  content: string;
  type: 'approval' | 'announcement' | 'system';
  read: boolean;
  createdAt: string;
  link?: string;
}

export const DEPARTMENTS = ['技术部', '市场部', '财务部', '人事部', '行政部', '产品部', '销售部', '运营部'] as const;
export type Department = typeof DEPARTMENTS[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: '系统管理员',
  department_head: '部门负责人',
  employee: '普通员工',
  hr: 'HR专员',
  finance: '财务专员',
};

export const LEAVE_TYPE_LABELS: Record<LeaveApplication['type'], string> = {
  annual: '年假',
  personal: '事假',
  sick: '病假',
  marriage: '婚假',
  maternity: '产假',
  overtime: '加班',
};

export type Permission =
  | 'view_home'
  | 'view_announcements'
  | 'manage_announcements'
  | 'view_roster'
  | 'manage_roster'
  | 'view_business_trip'
  | 'approve_business_trip'
  | 'view_social_insurance'
  | 'manage_social_insurance'
  | 'view_onboarding'
  | 'manage_onboarding'
  | 'view_leave'
  | 'approve_leave'
  | 'view_meeting_rooms'
  | 'view_knowledge_base'
  | 'manage_knowledge_base'
  | 'view_todo_center'
  | 'view_profile';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  employee: [
    'view_home',
    'view_announcements',
    'view_business_trip',
    'view_leave',
    'view_meeting_rooms',
    'view_knowledge_base',
    'view_profile',
    'view_social_insurance',
  ],
  department_head: [
    'view_home',
    'view_announcements',
    'view_business_trip',
    'approve_business_trip',
    'view_leave',
    'approve_leave',
    'view_meeting_rooms',
    'view_knowledge_base',
    'view_todo_center',
    'view_profile',
    'view_social_insurance',
  ],
  hr: [
    'view_home',
    'view_announcements',
    'manage_announcements',
    'view_roster',
    'manage_roster',
    'view_business_trip',
    'approve_business_trip',
    'view_social_insurance',
    'manage_social_insurance',
    'view_onboarding',
    'manage_onboarding',
    'view_leave',
    'approve_leave',
    'view_meeting_rooms',
    'view_knowledge_base',
    'manage_knowledge_base',
    'view_todo_center',
    'view_profile',
  ],
  finance: [
    'view_home',
    'view_announcements',
    'view_business_trip',
    'approve_business_trip',
    'view_social_insurance',
    'view_leave',
    'approve_leave',
    'view_meeting_rooms',
    'view_knowledge_base',
    'view_todo_center',
    'view_profile',
  ],
  admin: [
    'view_home',
    'view_announcements',
    'manage_announcements',
    'view_roster',
    'manage_roster',
    'view_business_trip',
    'approve_business_trip',
    'view_social_insurance',
    'manage_social_insurance',
    'view_onboarding',
    'manage_onboarding',
    'view_leave',
    'approve_leave',
    'view_meeting_rooms',
    'view_knowledge_base',
    'manage_knowledge_base',
    'view_todo_center',
    'view_profile',
  ],
};

export const ROUTE_PERMISSION_MAP: Record<string, Permission> = {
  '/': 'view_home',
  '/announcements': 'view_announcements',
  '/roster': 'view_roster',
  '/business-trip': 'view_business_trip',
  '/social-insurance': 'view_social_insurance',
  '/onboarding': 'view_onboarding',
  '/leave': 'view_leave',
  '/meeting-rooms': 'view_meeting_rooms',
  '/knowledge-base': 'view_knowledge_base',
  '/todo-center': 'view_todo_center',
  '/profile': 'view_profile',
};
