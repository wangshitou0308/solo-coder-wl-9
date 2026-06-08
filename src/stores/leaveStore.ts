import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LeaveApplication } from '@/types';
import { LEAVE_TYPE_LABELS } from '@/types';
import { leaveApplications } from '@/mock/leave';
import { useAuthStore } from './authStore';
import { useNotificationStore } from './notificationStore';

interface LeaveState {
  applications: LeaveApplication[];
  addLeave: (application: LeaveApplication) => void;
  approveLeave: (applicationId: string, comment?: string) => void;
  rejectLeave: (applicationId: string, comment?: string) => void;
  calculateRemainingAnnualLeave: (employeeId: string) => number;
}

const ANNUAL_LEAVE_TOTAL = 10;

export const useLeaveStore = create<LeaveState>()(
  persist(
    (set, get) => ({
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

        const updatedApp = get().applications.find(a => a.id === applicationId);
        if (updatedApp && updatedApp.status === 'approved') {
          useNotificationStore.getState().notify(
            updatedApp.applicantId,
            '请假申请已通过',
            `您的${LEAVE_TYPE_LABELS[updatedApp.type]}申请已通过审批`,
            'approval',
            `/leave/${applicationId}`
          );
        } else if (updatedApp) {
          const nextPending = updatedApp.approvalChain.find(n => n.status === 'pending');
          if (nextPending) {
            useNotificationStore.getState().notify(
              nextPending.userId,
              '待审批：请假申请',
              `${updatedApp.applicantName}的${LEAVE_TYPE_LABELS[updatedApp.type]}申请待您审批`,
              'approval',
              `/leave/${applicationId}`
            );
          }
        }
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

        const updatedApp = get().applications.find(a => a.id === applicationId);
        if (updatedApp) {
          useNotificationStore.getState().notify(
            updatedApp.applicantId,
            '请假申请已驳回',
            `您的${LEAVE_TYPE_LABELS[updatedApp.type]}申请已被驳回`,
            'approval',
            `/leave/${applicationId}`
          );
        }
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
            const days = app.isHalfDay
              ? 0.5
              : Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
            return sum + days;
          }, 0);
        return Math.max(0, ANNUAL_LEAVE_TOTAL - used);
      },
    }),
    {
      name: 'leave-storage',
    }
  )
);
