import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  X,
  Bell,
  FileText,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotificationStore, useAuthStore } from '@/stores';

interface NotificationPanelProps {
  open: boolean;
  onClose: () => void;
}

const TYPE_ICON: Record<string, React.ReactNode> = {
  approval: <FileText className="w-5 h-5 text-blue-500" />,
  announcement: <Bell className="w-5 h-5 text-orange-500" />,
  system: <Shield className="w-5 h-5 text-gray-500" />,
};

export default function NotificationPanel({ open, onClose }: NotificationPanelProps) {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const panelRef = useRef<HTMLDivElement>(null);

  const myNotifications = currentUser
    ? notifications
        .filter((n) => n.userId === currentUser.id)
        .slice(0, 10)
    : [];

  const unreadCount = myNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, onClose]);

  function handleNotificationClick(id: string, link?: string) {
    markAsRead(id);
    onClose();
    if (link) navigate(link);
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/20 z-40 transition-opacity" />
      )}

      <div
        ref={panelRef}
        className={cn(
          'fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-500" />
            <h2 className="text-lg font-semibold text-gray-900">消息通知</h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-600 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {myNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <Bell className="w-12 h-12 mb-3" />
              <p className="text-sm">暂无通知</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {myNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n.id, n.link)}
                  className={cn(
                    'px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors',
                    !n.read && 'bg-blue-50/50'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      {TYPE_ICON[n.type] || <Bell className="w-5 h-5 text-gray-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={cn('text-sm font-medium truncate', n.read ? 'text-gray-600' : 'text-gray-900')}>
                          {n.title}
                        </span>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                        )}
                      </div>
                      <p className={cn('text-xs leading-relaxed', n.read ? 'text-gray-400' : 'text-gray-500')}>
                        {n.content}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {format(new Date(n.createdAt), 'MM-dd HH:mm', { locale: zhCN })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 p-3">
          <button
            onClick={() => {
              onClose();
              navigate('/profile?tab=notifications');
            }}
            className="w-full flex items-center justify-center gap-1 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
          >
            查看全部
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
}
