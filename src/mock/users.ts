import type { User } from '@/types';

export const users: User[] = [
  {
    id: 'u001',
    name: '张伟',
    role: 'admin',
    department: '技术部',
    avatar: '/avatars/zhangwei.jpg',
    employeeId: 'EMP001',
  },
  {
    id: 'u002',
    name: '李明',
    role: 'department_head',
    department: '产品部',
    avatar: '/avatars/liming.jpg',
    employeeId: 'EMP002',
  },
  {
    id: 'u003',
    name: '王芳',
    role: 'employee',
    department: '市场部',
    avatar: '/avatars/wangfang.jpg',
    employeeId: 'EMP003',
  },
  {
    id: 'u004',
    name: '陈静',
    role: 'hr',
    department: '人事部',
    avatar: '/avatars/chenjing.jpg',
    employeeId: 'EMP004',
  },
  {
    id: 'u005',
    name: '刘洋',
    role: 'finance',
    department: '财务部',
    avatar: '/avatars/liuyang.jpg',
    employeeId: 'EMP005',
  },
];
