import { create } from 'zustand';
import type { OnboardingTask } from '@/types';
import { onboardingTasks } from '@/mock/onboarding';

interface OnboardingState {
  tasks: OnboardingTask[];
  addTask: (task: OnboardingTask) => void;
  completeSubTask: (taskId: string, subTaskIndex: number) => void;
  signContract: (taskId: string) => void;
  confirmHandbook: (taskId: string) => void;
  addMaterial: (taskId: string, material: string) => void;
}

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  tasks: onboardingTasks,
  addTask: (task) => {
    set((state) => ({ tasks: [...state.tasks, task] }));
  },
  completeSubTask: (taskId, subTaskIndex) => {
    set((state) => ({
      tasks: state.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const updatedTasks = task.tasks.map((st, idx) =>
          idx === subTaskIndex ? { ...st, completed: true } : st
        );
        const allCompleted = updatedTasks.every((st) => st.completed);
        return {
          ...task,
          tasks: updatedTasks,
          status: allCompleted && task.contractSigned && task.handbookConfirmed
            ? 'completed' as const
            : task.status,
        };
      }),
    }));
  },
  signContract: (taskId) => {
    set((state) => ({
      tasks: state.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const allSubCompleted = task.tasks.every((st) => st.completed);
        return {
          ...task,
          contractSigned: true,
          status: allSubCompleted && task.handbookConfirmed
            ? 'completed' as const
            : task.status,
        };
      }),
    }));
  },
  confirmHandbook: (taskId) => {
    set((state) => ({
      tasks: state.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const allSubCompleted = task.tasks.every((st) => st.completed);
        return {
          ...task,
          handbookConfirmed: true,
          status: allSubCompleted && task.contractSigned
            ? 'completed' as const
            : task.status,
        };
      }),
    }));
  },
  addMaterial: (taskId, material) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId
          ? { ...task, materials: [...task.materials, material] }
          : task
      ),
    }));
  },
}));
