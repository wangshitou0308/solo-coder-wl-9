import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Employee } from '@/types';
import { employees } from '@/mock/employees';

interface EmployeeState {
  employees: Employee[];
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  searchEmployees: (query: string) => Employee[];
  filterByDepartment: (dept: string) => Employee[];
  getEmployeeById: (id: string) => Employee | undefined;
}

export const useEmployeeStore = create<EmployeeState>()(
  persist(
    (set, get) => ({
      employees: employees,
      addEmployee: (employee) => {
        set((state) => ({ employees: [...state.employees, employee] }));
      },
      updateEmployee: (id, data) => {
        set((state) => ({
          employees: state.employees.map((e) =>
            e.id === id ? { ...e, ...data } : e
          ),
        }));
      },
      deleteEmployee: (id) => {
        set((state) => ({
          employees: state.employees.filter((e) => e.id !== id),
        }));
      },
      searchEmployees: (query) => {
        const q = query.toLowerCase();
        return get().employees.filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.employeeId.toLowerCase().includes(q) ||
            e.department.toLowerCase().includes(q) ||
            e.position.toLowerCase().includes(q)
        );
      },
      filterByDepartment: (dept) => {
        return get().employees.filter((e) => e.department === dept);
      },
      getEmployeeById: (id) => {
        return get().employees.find((e) => e.id === id);
      },
    }),
    {
      name: 'employee-storage',
    }
  )
);
