import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plane,
  CalendarOff,
  Clock,
  Users,
  Building2,
  BookOpen,
  ClipboardList,
  Bell,
  ChevronRight,
  MessageSquare,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useAuthStore, useAnnouncementStore, useTodoStore, useNotificationStore } from '@/stores';
import type { Announcement, Notification } from '@/types';
import EmptyState from '@/components/ui/EmptyState';

const QUICK_ACTIONS = [
  { icon: Plane, label: '出差申请', path: '/business-trip/new', gradient: 'from-blue-500 to-blue-600' },
  { icon: CalendarOff, label: '请假申请', path: '/leave/new', gradient: 'from-blue-400 to-blue-500' },
  { icon: Clock, label: '加班申请', path: '/leave/new', gradient: 'from-indigo-500 to-indigo-600' },
  { icon: Building2, label: '会议室预约', path: '/meeting-rooms', gradient: 'from-blue-500 to-cyan-500' },
  { icon: Users, label: '社保申请', path: '/social-insurance/apply', gradient: 'from-cyan-500 to-blue-500' },
  { icon: BookOpen, label: '知识库', path: '/knowledge-base', gradient: 'from-blue-600 to-indigo-600' },
  { icon: ClipboardList, label: '花名册', path: '/roster', gradient: 'from-indigo-400 to-blue-500' },
  { icon: Bell, label: '待办中心', path: '/todo-center', gradient: 'from-blue-500 to-blue-700' },
] as const;

const TYPE_LABELS: Record<Announcement['type'], string> = {
  news: '新闻',
  notice: '通知公告',
  regulation: '规章制度',
};

export default function Home() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const { items, getUnread, markAsRead } = useAnnouncementStore();
  const { getUnread: getUnreadNotifications, markAsRead: markNotificationRead } = useNotificationStore();
  const pendingApprovals = useTodoStore((s) => s.pendingApprovals);

  const topAnnouncements = items.filter((a) => a.isTop);
  const unreadAnnouncements = currentUser ? getUnread(currentUser.id) : [];
  const unreadNotifications = currentUser ? getUnreadNotifications(currentUser.id) : [];
  const totalUnread = unreadAnnouncements.length + unreadNotifications.length;
  const recentAnnouncements = [...items]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const businessTripCount = pendingApprovals().filter((t) => t.type === 'businessTrip').length;
  const leaveCount = pendingApprovals().filter((t) => t.type === 'leave').length;
  const socialInsuranceCount = pendingApprovals().filter((t) => t.type === 'socialInsurance').length;

  const [bannerIndex, setBannerIndex] = useState(0);

  const nextBanner = useCallback(() => {
    if (topAnnouncements.length === 0) return;
    setBannerIndex((prev) => (prev + 1) % topAnnouncements.length);
  }, [topAnnouncements.length]);

  useEffect(() => {
    if (topAnnouncements.length === 0) return;
    const timer = setInterval(nextBanner, 4000);
    return () => clearInterval(timer);
  }, [nextBanner, topAnnouncements.length]);

  const handleUnreadClick = (announcementId: string) => {
    if (currentUser) {
      markAsRead(currentUser.id, announcementId);
    }
    navigate(`/announcements/${announcementId}`);
  };

  const handleNotificationClick = (notification: Notification) => {
    markNotificationRead(notification.id);
    if (notification.link) {
      navigate(notification.link);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {topAnnouncements.length > 0 && (
        <div
          className="relative rounded-xl overflow-hidden bg-gradient-to-r from-blue-600 to-blue-800 text-white cursor-pointer h-48 md:h-56"
          onClick={() => navigate(`/announcements/${topAnnouncements[bannerIndex].id}`)}
        >
          <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-center">
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded w-fit mb-2">
              {TYPE_LABELS[topAnnouncements[bannerIndex].type]}
            </span>
            <h2 className="text-xl md:text-2xl font-bold mb-2 line-clamp-2">
              {topAnnouncements[bannerIndex].title}
            </h2>
            <p className="text-sm text-blue-100">
              {topAnnouncements[bannerIndex].author} · {format(new Date(topAnnouncements[bannerIndex].createdAt), 'yyyy年M月d日', { locale: zhCN })}
            </p>
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {topAnnouncements.map((_, idx) => (
              <button
                key={idx}
                className={`w-2 h-2 rounded-full transition-all ${idx === bannerIndex ? 'bg-white w-6' : 'bg-white/40'}`}
                onClick={(e) => { e.stopPropagation(); setBannerIndex(idx); }}
              />
            ))}
          </div>
        </div>
      )}

      {totalUnread > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              未读消息
              <span className="text-sm bg-red-500 text-white px-1.5 py-0.5 rounded-full">
                {totalUnread}
              </span>
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {unreadNotifications.slice(0, 6).map((notification) => (
              <div
                key={notification.id}
                className="bg-white rounded-lg p-4 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex gap-3"
                onClick={() => handleNotificationClick(notification)}
              >
                <span className="w-2 h-2 rounded-full bg-orange-500 mt-2 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-800 truncate">{notification.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{notification.content}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 shrink-0 mt-1" />
              </div>
            ))}
            {unreadAnnouncements.slice(0, Math.max(0, 6 - unreadNotifications.length)).map((announcement) => (
              <div
                key={announcement.id}
                className="bg-white rounded-lg p-4 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex gap-3"
                onClick={() => handleUnreadClick(announcement.id)}
              >
                <span className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-800 truncate">{announcement.title}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {announcement.author} · {format(new Date(announcement.createdAt), 'MM-dd HH:mm')}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 shrink-0 mt-1" />
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-blue-500" />
          待办提醒
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div
            className="bg-white rounded-lg p-4 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate('/todo-center?type=businessTrip')}
          >
            <div className="flex items-center justify-between">
              <span className="text-gray-600">出差审批</span>
              {businessTripCount > 0 && (
                <span className="bg-red-50 text-red-600 text-sm font-semibold px-2 py-0.5 rounded">
                  {businessTripCount}
                </span>
              )}
            </div>
            {businessTripCount === 0 && <p className="text-sm text-gray-400 mt-1">暂无待办</p>}
          </div>
          <div
            className="bg-white rounded-lg p-4 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate('/todo-center?type=leave')}
          >
            <div className="flex items-center justify-between">
              <span className="text-gray-600">请假审批</span>
              {leaveCount > 0 && (
                <span className="bg-red-50 text-red-600 text-sm font-semibold px-2 py-0.5 rounded">
                  {leaveCount}
                </span>
              )}
            </div>
            {leaveCount === 0 && <p className="text-sm text-gray-400 mt-1">暂无待办</p>}
          </div>
          <div
            className="bg-white rounded-lg p-4 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate('/todo-center?type=socialInsurance')}
          >
            <div className="flex items-center justify-between">
              <span className="text-gray-600">社保审批</span>
              {socialInsuranceCount > 0 && (
                <span className="bg-red-50 text-red-600 text-sm font-semibold px-2 py-0.5 rounded">
                  {socialInsuranceCount}
                </span>
              )}
            </div>
            {socialInsuranceCount === 0 && <p className="text-sm text-gray-400 mt-1">暂无待办</p>}
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">快捷入口</h3>
        <div className="grid grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.label}
              className="hover:scale-105 transition-transform"
              onClick={() => navigate(action.path)}
            >
              <div className={`bg-gradient-to-br ${action.gradient} flex flex-col items-center justify-center gap-2 py-4 rounded-xl text-white shadow-sm`}>
                <action.icon className="w-6 h-6" />
                <span className="text-sm font-medium">{action.label}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800">最新公告</h3>
          <button
            className="text-sm text-blue-500 hover:text-blue-600"
            onClick={() => navigate('/announcements')}
          >
            查看全部 →
          </button>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
          {recentAnnouncements.map((announcement) => {
            const isRead = currentUser ? announcement.readBy.includes(currentUser.id) : false;
            return (
              <div
                key={announcement.id}
                className="p-4 hover:bg-gray-50 cursor-pointer transition-colors flex items-center gap-3"
                onClick={() => navigate(`/announcements/${announcement.id}`)}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isRead ? 'bg-gray-300' : 'bg-blue-500'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {announcement.isTop && (
                      <span className="text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded">置顶</span>
                    )}
                    <span className="font-medium text-gray-800 truncate">{announcement.title}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {announcement.author} · {format(new Date(announcement.createdAt), 'yyyy-MM-dd')}
                  </p>
                </div>
                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded shrink-0">
                  {TYPE_LABELS[announcement.type]}
                </span>
              </div>
            );
          })}
          {recentAnnouncements.length === 0 && (
            <EmptyState title="暂无公告" description="当前没有最新公告" />
          )}
        </div>
      </section>
    </div>
  );
}
