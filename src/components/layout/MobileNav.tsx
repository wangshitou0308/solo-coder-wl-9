import { NavLink, useLocation } from 'react-router-dom';
import { Home, ClipboardList, FileText, Calendar, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TabItem {
  label: string;
  icon: React.ElementType;
  path: string;
}

const tabs: TabItem[] = [
  { label: '首页', icon: Home, path: '/' },
  { label: '待办', icon: ClipboardList, path: '/todo-center' },
  { label: '申请', icon: FileText, path: '/leave' },
  { label: '会议室', icon: Calendar, path: '/meeting-rooms' },
  { label: '我的', icon: User, path: '/profile' },
];

export default function MobileNav() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white md:hidden">
      <div className="flex items-center justify-around px-2 py-1">
        {tabs.map((tab) => {
          const active = isActive(tab.path);
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium transition-colors',
                active
                  ? 'text-blue-700'
                  : 'text-slate-500 hover:text-slate-700'
              )}
            >
              <Icon className={cn('h-5 w-5', active && 'stroke-[2.5]')} />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
