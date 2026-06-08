import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Calendar, Tag, Pin } from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useAuthStore, useAnnouncementStore } from '@/stores';
import type { Announcement } from '@/types';

const TYPE_LABELS: Record<Announcement['type'], string> = {
  news: '新闻',
  notice: '通知公告',
  regulation: '规章制度',
};

const TYPE_BADGE_COLORS: Record<Announcement['type'], string> = {
  news: 'bg-blue-50 text-blue-600',
  notice: 'bg-amber-50 text-amber-600',
  regulation: 'bg-purple-50 text-purple-600',
};

export default function AnnouncementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const { items, markAsRead } = useAnnouncementStore();

  const announcement = items.find((a) => a.id === id);

  useEffect(() => {
    if (announcement && currentUser && !announcement.readBy.includes(currentUser.id)) {
      markAsRead(currentUser.id, announcement.id);
    }
  }, [announcement, currentUser, markAsRead]);

  if (!announcement) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">公告不存在或已删除</p>
          <button
            className="text-blue-600 hover:text-blue-700 text-sm"
            onClick={() => navigate('/announcements')}
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
      <button
        className="flex items-center gap-1.5 text-gray-500 hover:text-blue-600 transition-colors mb-6"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">返回</span>
      </button>

      <article className="bg-white rounded-xl border border-gray-100 p-6 md:p-8">
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <span className={`text-xs px-2 py-0.5 rounded ${TYPE_BADGE_COLORS[announcement.type]}`}>
            {TYPE_LABELS[announcement.type]}
          </span>
          {announcement.isTop && (
            <span className="inline-flex items-center gap-0.5 text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded">
              <Pin className="w-3 h-3" /> 置顶
            </span>
          )}
        </div>

        <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">
          {announcement.title}
        </h1>

        <div className="flex items-center gap-4 text-sm text-gray-400 mb-6 pb-6 border-b border-gray-100">
          <span className="inline-flex items-center gap-1">
            <User className="w-3.5 h-3.5" /> {announcement.author}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {format(new Date(announcement.createdAt), 'yyyy年M月d日 HH:mm', { locale: zhCN })}
          </span>
          {announcement.department && (
            <span className="inline-flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" /> {announcement.department}
            </span>
          )}
        </div>

        <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
          {announcement.content}
        </div>
      </article>
    </div>
  );
}
