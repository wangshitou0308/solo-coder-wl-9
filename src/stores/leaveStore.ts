import { create } from 'zustand';
import type { LeaveApplication } from '@/types';
import { leaveApplications } from '@/mock/leave';
import { useAuthStore } from './authStore';

interface LeaveState {
  applications: LeaveApplication[];
  addLeave: (application: LeaveApplication) => void;
  approveLeave: (applicationId: string, comment?: string) => void;
  rejectLeave: (applicationId: string, comment?: string) => void;
  calculateRemainingAnnualLeave: (employeeId: string) => number;
}

const ANNUAL_LEAVE_TOTAL = 10;

export const useLeaveStore = create<LeaveState>()((set, get) => ({
  applications: leaveApplications,
  addLeave: (application) => {
    set((state) => ({ applications: [application, ...state.applications] }));
  },
  approveLeave: (applicationId, comment) => {
    const currentUser = useAuthStore.getState().currentUser;
    if (!currentUser) return;

    set((state) => ({
      applications: state.applications.map((app) => {
        if (app.id !== applicationId) return app;
        const currentIdx = app.approvalChain.findIndex(
          (n) => n.userId === currentUser.id && n.status === 'pending'
        );
        if (currentIdx === -1) return app;

        const updatedChain = app.approvalChain.map((node, idx) =>
          idx === currentIdx
            ? { ...node, status: 'approved' as const, comment, timestamp: new Date().toISOString() }
            : node
        );
        const allApproved = updatedChain.every((n) => n.status === 'approved');
        return { ...app, approvalChain: updatedChain, status: allApproved ? 'approved' as const : app.status };
      }),
    }));
  },
  rejectLeave: (applicationId, comment) => {
    const currentUser = useAuthStore.getState().currentUser;
    if (!currentUser) return;

    set((state) => ({
      applications: state.applications.map((app) => {
        if (app.id !== applicationId) return app;
        const currentIdx = app.approvalChain.findIndex(
          (n) => n.userId === currentUser.id && n.status === 'pending'
        );
        if (currentIdx === -1) return app;

        const updatedChain = app.approvalChain.map((node, idx) =>
          idx === currentIdx
            ? { ...node, status: 'rejected' as const, comment, timestamp: new Date().toISOString() }
            : node
        );
        return { ...app, approvalChain: updatedChain, status: 'rejected' as const };
      }),
    }));
  },
  calculateRemainingAnnualLeave: (employeeId) => {
    const used = get()
      .applications.filter(
        (app) =>
          app.applicantId === employeeId &&
          app.type === 'annual' &&
          app.status === 'approved'
      )
      .reduce((sum, app) => {
        const start = new Date(app.startDate);
        const end = new Date(app.endDate);
        return sum + Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      }, 0);
    return Math.max(0, ANNUAL_LEAVE_TOTAL - used);
  },
}));
