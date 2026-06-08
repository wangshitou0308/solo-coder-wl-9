import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, LogOut, ChevronRight } from 'lucide-react';
import { useAuthStore, useNotificationStore } from '@/stores';
import { cn } from '@/lib/utils';

const breadcrumbMap: Record<string, string> = {
  '/': '首页',
  '/announcements': '信息公示',
  '/roster': '花名册',
  '/business-trip': '出差申请',
  '/social-insurance': '社保公积金',
  '/onboarding': '入职管理',
  '/leave': '请假加班',
  '/meeting-rooms': '会议室',
  '/knowledge-base': '知识库',
  '/todo-center': '待办中心',
  '/profile': '个人中心',
};

function Breadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length === 0) {
    return (
      <div className="flex items-center text-sm text-slate-500">
        <span className="text-slate-700 font-medium">首页</span>
      </div>
    );
  }

  const items: { label: string; path: string }[] = [
    { label: '首页', path: '/' },
  ];

  let currentPath = '';
  for (const segment of segments) {
    currentPath += `/${segment}`;
    const label = breadcrumbMap[currentPath] || segment;
    items.push({ label, path: currentPath });
  }

  return (
    <div className="flex items-center text-sm">
      {items.map((item, idx) => (
        <span key={item.path} className="flex items-center">
          {idx > 0 && <ChevronRight className="mx-1 h-3.5 w-3.5 text-slate-400" />}
          {idx === items.length - 1 ? (
            <span className="text-slate-700 font-medium">{item.label}</span>
          ) : (
            <span className="text-slate-500">{item.label}</span>
          )}
        </span>
      ))}
    </div>
  );
}

interface HeaderProps {
  onMobileMenuToggle: () => void;
  onNotificationClick: () => void;
}

export default function Header({ onMobileMenuToggle, onNotificationClick }: HeaderProps) {
  const { currentUser, logout } = useAuthStore();
  const { getUnread } = useNotificationStore();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = currentUser ? getUnread(currentUser.id).length : 0;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onNotificationClick}
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {currentUser && (
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100 transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-medium text-white">
                {currentUser.name.charAt(0)}
              </div>
              <span className="hidden text-sm font-medium text-slate-700 sm:inline">
                {currentUser.name}
              </span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-1 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-lg animate-fade-in">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/profile');
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  个人中心
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  onClick={handleLogout}
                  className={cn(
                    'flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50'
                  )}
                >
                  <LogOut className="h-4 w-4" />
                  退出登录
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
