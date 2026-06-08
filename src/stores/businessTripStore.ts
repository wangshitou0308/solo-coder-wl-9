import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BusinessTrip, ApprovalNode, SettlementReport } from '@/types';
import { businessTrips } from '@/mock/businessTrips';
import { useAuthStore } from './authStore';
import { useEmployeeStore } from './employeeStore';
import { useNotificationStore } from './notificationStore';

interface BusinessTripState {
  trips: BusinessTrip[];
  addTrip: (trip: BusinessTrip) => void;
  approveTrip: (tripId: string, comment?: string) => void;
  rejectTrip: (tripId: string, comment?: string) => void;
  forwardTrip: (tripId: string, comment?: string) => void;
  submitSettlement: (tripId: string, settlement: SettlementReport) => void;
}

function buildApprovalChain(applicantId: string, totalEstimated: number): ApprovalNode[] {
  const applicant = useEmployeeStore.getState().getEmployeeById(applicantId);
  if (!applicant) return [];

  const chain: ApprovalNode[] = [];

  const supervisor = useEmployeeStore.getState().employees.find(
    (e) => e.department === applicant.department && e.position.includes('主管')
  );
  if (supervisor) {
    chain.push({
      role: '直属主管',
      userId: supervisor.id,
      userName: supervisor.name,
      status: 'pending',
    });
  }

  const deptHead = useEmployeeStore.getState().employees.find(
    (e) => e.department === applicant.department && e.position.includes('总监')
  );
  if (deptHead) {
    chain.push({
      role: '部门负责人',
      userId: deptHead.id,
      userName: deptHead.name,
      status: 'pending',
    });
  }

  if (totalEstimated > 5000) {
    const finance = useEmployeeStore.getState().employees.find(
      (e) => e.department === '财务部'
    );
    if (finance) {
      chain.push({
        role: '财务专员',
        userId: finance.id,
        userName: finance.name,
        status: 'pending',
      });
    }
  }

  return chain;
}

function advanceApprovalChain(
  chain: ApprovalNode[],
  currentUserId: string,
  action: 'approved' | 'rejected' | 'forwarded',
  comment?: string
): { chain: ApprovalNode[]; allApproved: boolean } {
  const currentIdx = chain.findIndex(
    (n) => n.userId === currentUserId && n.status === 'pending'
  );
  if (currentIdx === -1) return { chain, allApproved: false };

  const updated = chain.map((node, idx) => {
    if (idx === currentIdx) {
      return { ...node, status: action, comment, timestamp: new Date().toISOString() };
    }
    return node;
  });

  const allApproved = updated.every((n) => n.status === 'approved');
  return { chain: updated, allApproved };
}

export const useBusinessTripStore = create<BusinessTripState>()(
  persist(
    (set, get) => ({
      trips: businessTrips,
      addTrip: (trip) => {
        const chain = buildApprovalChain(trip.applicantId, trip.totalEstimated);
        set((state) => ({
          trips: [...state.trips, { ...trip, approvalChain: chain }],
        }));
      },
      approveTrip: (tripId, comment) => {
        const currentUser = useAuthStore.getState().currentUser;
        if (!currentUser) return;

        set((state) => ({
          trips: state.trips.map((trip) => {
            if (trip.id !== tripId) return trip;
            const { chain, allApproved } = advanceApprovalChain(
              trip.approvalChain,
              currentUser.id,
              'approved',
              comment
            );
            return {
          ...trip,
          approvalChain: chain,
          status: allApproved ? 'approved' : trip.status,
        };
      }),
    }));

    const updatedTrip = get().trips.find(t => t.id === tripId);
    if (updatedTrip && updatedTrip.status === 'approved') {
      useNotificationStore.getState().notify(
        updatedTrip.applicantId,
        '出差申请已通过',
        `您的出差申请（${updatedTrip.destination}）已通过审批`,
        'approval',
        `/business-trip/${tripId}`
      );
    } else if (updatedTrip) {
      const nextPending = updatedTrip.approvalChain.find(n => n.status === 'pending');
      if (nextPending) {
        useNotificationStore.getState().notify(
          nextPending.userId,
          '待审批：出差申请',
          `${updatedTrip.applicantName}的出差申请（${updatedTrip.destination}）待您审批`,
          'approval',
          `/business-trip/${tripId}`
        );
      }
    }
  },
      rejectTrip: (tripId, comment) => {
        const currentUser = useAuthStore.getState().currentUser;
        if (!currentUser) return;

        set((state) => ({
          trips: state.trips.map((trip) => {
            if (trip.id !== tripId) return trip;
            const { chain } = advanceApprovalChain(
              trip.approvalChain,
              currentUser.id,
              'rejected',
              comment
            );
            return { ...trip, approvalChain: chain, status: 'rejected' };
      }),
    }));

    const updatedTrip = get().trips.find(t => t.id === tripId);
    if (updatedTrip) {
      useNotificationStore.getState().notify(
        updatedTrip.applicantId,
        '出差申请已驳回',
        `您的出差申请（${updatedTrip.destination}）已被驳回`,
        'approval',
        `/business-trip/${tripId}`
      );
    }
  },
      forwardTrip: (tripId, comment) => {
        const currentUser = useAuthStore.getState().currentUser;
        if (!currentUser) return;

        set((state) => ({
          trips: state.trips.map((trip) => {
            if (trip.id !== tripId) return trip;
            const { chain } = advanceApprovalChain(
              trip.approvalChain,
              currentUser.id,
              'forwarded',
              comment
            );
            return { ...trip, approvalChain: chain };
          }),
        }));
      },
      submitSettlement: (tripId, settlement) => {
        set((state) => ({
          trips: state.trips.map((trip) =>
            trip.id === tripId
              ? { ...trip, settlement, status: 'settled' as const }
              : trip
          ),
        }));
      },
    }),
    {
      name: 'business-trip-storage',
    }
  )
);
