import { create } from 'zustand';
import type { SocialInsuranceApplication, SocialInsuranceRecord } from '@/types';
import { socialInsuranceApplications, socialInsuranceRecords } from '@/mock/socialInsurance';
import { useAuthStore } from './authStore';

interface SocialInsuranceState {
  applications: SocialInsuranceApplication[];
  records: SocialInsuranceRecord[];
  addApplication: (application: SocialInsuranceApplication) => void;
  reviewApplication: (
    applicationId: string,
    status: 'approved' | 'rejected',
    comment?: string
  ) => void;
}

export const useSocialInsuranceStore = create<SocialInsuranceState>()((set) => ({
  applications: socialInsuranceApplications,
  records: socialInsuranceRecords,
  addApplication: (application) => {
    set((state) => ({ applications: [application, ...state.applications] }));
  },
  reviewApplication: (applicationId, status, comment) => {
    const currentUser = useAuthStore.getState().currentUser;
    if (!currentUser) return;

    set((state) => ({
      applications: state.applications.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              status,
              reviewedBy: currentUser.id,
              reviewComment: comment,
            }
          : app
      ),
    }));
  },
}));
