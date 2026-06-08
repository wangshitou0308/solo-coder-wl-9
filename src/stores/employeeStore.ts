import { create } from 'zustand';
import type { Employee } from '@/types';
import { employees } from '@/mock/employees';

interface EmployeeState {
  employees: Employee[];
  searchEmployees: (query: string) => Employee[];
  filterByDepartment: (dept: string) => Employee[];
  getEmployeeById: (id: string) => Employee | undefined;
}

export const useEmployeeStore = create<EmployeeState>()((set, get) => ({
  employees: employees,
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
}));
