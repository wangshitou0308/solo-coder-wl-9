import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SocialInsuranceApplication, SocialInsuranceRecord } from '@/types';
import { socialInsuranceApplications, socialInsuranceRecords } from '@/mock/socialInsurance';
import { useAuthStore } from './authStore';
import { useNotificationStore } from './notificationStore';

const INSURANCE_TYPE_LABELS: Record<SocialInsuranceApplication['type'], string> = {
  base_adjustment: '基数调整',
  fund_ratio: '比例变更',
  commercial_insurance: '商业保险',
};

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

export const useSocialInsuranceStore = create<SocialInsuranceState>()(
  persist(
    (set, get) => ({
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

        const updatedApp = get().applications.find(a => a.id === applicationId);
        if (updatedApp) {
          const statusLabel = status === 'approved' ? '已通过' : '已驳回';
          useNotificationStore.getState().notify(
            updatedApp.applicantId,
            `社保申请${statusLabel}`,
            `您的${INSURANCE_TYPE_LABELS[updatedApp.type]}申请${statusLabel}`,
            'approval',
            `/social-insurance/${applicationId}`
          );
        }
      },
    }),
    {
      name: 'social-insurance-storage',
    }
  )
);
