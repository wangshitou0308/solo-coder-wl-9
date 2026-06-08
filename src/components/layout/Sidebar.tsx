import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Megaphone,
  Users,
  Briefcase,
  Shield,
  UserPlus,
  CalendarClock,
  Calendar,
  BookOpen,
  ClipboardList,
  User,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS, type Permission } from '@/types';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  permission: Permission;
}

const navItems: NavItem[] = [
  { label: '首页', icon: Home, path: '/', permission: 'view_home' },
  { label: '信息公示', icon: Megaphone, path: '/announcements', permission: 'view_announcements' },
  { label: '花名册', icon: Users, path: '/roster', permission: 'view_roster' },
  { label: '出差申请', icon: Briefcase, path: '/business-trip', permission: 'view_business_trip' },
  { label: '社保公积金', icon: Shield, path: '/social-insurance', permission: 'view_social_insurance' },
  { label: '入职管理', icon: UserPlus, path: '/onboarding', permission: 'view_onboarding' },
  { label: '请假加班', icon: CalendarClock, path: '/leave', permission: 'view_leave' },
  { label: '会议室', icon: Calendar, path: '/meeting-rooms', permission: 'view_meeting_rooms' },
  { label: '知识库', icon: BookOpen, path: '/knowledge-base', permission: 'view_knowledge_base' },
  { label: '待办中心', icon: ClipboardList, path: '/todo-center', permission: 'view_todo_center' },
  { label: '个人中心', icon: User, path: '/profile', permission: 'view_profile' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { currentUser, hasPermission } = useAuthStore();
  const location = useLocation();

  const visibleNavItems = navItems.filter((item) => hasPermission(item.permission));

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-30 flex h-screen flex-col bg-[#1E293B] text-slate-300 transition-all duration-300',
        collapsed ? 'w-[68px]' : 'w-[220px]',
        'hidden md:flex'
      )}
    >
      <div className={cn(
        'flex h-16 items-center border-b border-slate-700 px-4',
        collapsed ? 'justify-center' : 'gap-3'
      )}>
        <Building2 className="h-7 w-7 shrink-0 text-blue-400" />
        {!collapsed && (
          <span className="text-base font-semibold text-white whitespace-nowrap">
            企业行政平台
          </span>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <ul className="space-y-1">
          {visibleNavItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                    active
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-400 hover:bg-slate-700/60 hover:text-slate-200',
                    collapsed && 'justify-center px-0'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {currentUser && (
        <div className={cn(
          'border-t border-slate-700 px-3 py-3',
          collapsed ? 'flex flex-col items-center gap-1' : 'flex items-center gap-3'
        )}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-medium text-white">
            {currentUser.name.charAt(0)}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-200">{currentUser.name}</p>
              <span className="inline-block mt-0.5 rounded bg-slate-600 px-1.5 py-0.5 text-[10px] leading-none text-slate-300">
                {ROLE_LABELS[currentUser.role]}
              </span>
            </div>
          )}
        </div>
      )}

      <button
        onClick={onToggle}
        className={cn(
          'flex h-10 items-center border-t border-slate-700 text-slate-500 transition-colors hover:text-slate-300',
          collapsed ? 'justify-center' : 'justify-end px-4'
        )}
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </aside>
  );
}
