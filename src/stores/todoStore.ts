import { create } from 'zustand';
import { useAuthStore } from './authStore';
import { useBusinessTripStore } from './businessTripStore';
import { useLeaveStore } from './leaveStore';
import { useSocialInsuranceStore } from './socialInsuranceStore';

export interface TodoItem {
  id: string;
  type: 'businessTrip' | 'leave' | 'socialInsurance';
  title: string;
  applicantName: string;
  department: string;
  createdAt: string;
}

interface TodoState {
  pendingApprovals: () => TodoItem[];
}

export const useTodoStore = create<TodoState>()(() => ({
  pendingApprovals: () => {
    const currentUser = useAuthStore.getState().currentUser;
    if (!currentUser) return [];

    const todos: TodoItem[] = [];

    const businessTrips = useBusinessTripStore.getState().trips.filter(
      (trip) => {
        if (trip.status !== 'pending') return false;
        const firstPending = trip.approvalChain.find((n) => n.status === 'pending');
        return firstPending?.userId === currentUser.id;
      }
    );
    for (const trip of businessTrips) {
      todos.push({
        id: trip.id,
        type: 'businessTrip',
        title: `出差申请 - ${trip.destination}`,
        applicantName: trip.applicantName,
        department: trip.department,
        createdAt: trip.createdAt,
      });
    }

    const leaveApps = useLeaveStore.getState().applications.filter(
      (app) => {
        if (app.status !== 'pending') return false;
        const firstPending = app.approvalChain.find((n) => n.status === 'pending');
        return firstPending?.userId === currentUser.id;
      }
    );
    for (const app of leaveApps) {
      todos.push({
        id: app.id,
        type: 'leave',
        title: `请假申请 - ${app.type}`,
        applicantName: app.applicantName,
        department: app.department,
        createdAt: app.createdAt,
      });
    }

    const socialApps = useSocialInsuranceStore.getState().applications.filter(
      (app) => app.status === 'pending'
    );
    for (const app of socialApps) {
      todos.push({
        id: app.id,
        type: 'socialInsurance',
        title: `社保申请 - ${app.type}`,
        applicantName: app.applicantName,
        department: app.department,
        createdAt: app.createdAt,
      });
    }

    return todos.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
}));
