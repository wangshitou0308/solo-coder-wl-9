import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Pin, Building2, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { useAuthStore, useAnnouncementStore } from '@/stores';
import { DEPARTMENTS } from '@/types';
import type { Announcement } from '@/types';
import CreateAnnouncement from './CreateAnnouncement';

const TABS: { key: Announcement['type']; label: string }[] = [
  { key: 'news', label: '新闻' },
  { key: 'notice', label: '通知公告' },
  { key: 'regulation', label: '规章制度' },
];

const PAGE_SIZE = 8;

export default function AnnouncementList() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const { items, getByType } = useAnnouncementStore();

  const [activeTab, setActiveTab] = useState<Announcement['type']>('news');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);

  const isAdmin = currentUser && (currentUser.role === 'admin' || currentUser.role === 'hr');

  const filtered = useMemo(() => {
    let list = getByType(activeTab);
    if (search.trim()) {
      const keyword = search.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(keyword) ||
          a.author.toLowerCase().includes(keyword)
      );
    }
    return list.sort((a, b) => {
      if (a.isTop !== b.isTop) return a.isTop ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [activeTab, search, items, getByType]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleCardClick = (id: string) => {
    navigate(`/announcements/${id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">公告管理</h1>
        {isAdmin && (
          <button
            className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            onClick={() => setShowCreate(true)}
          >
            <Plus className="w-4 h-4" />
            新建公告
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <div className="flex bg-white rounded-lg border border-gray-200 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
              onClick={() => { setActiveTab(tab.key); setPage(1); }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索公告标题或作者..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {paged.map((announcement) => {
          const isRead = currentUser ? announcement.readBy.includes(currentUser.id) : false;
          return (
            <div
              key={announcement.id}
              className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleCardClick(announcement.id)}
            >
              <div className="flex items-start gap-3">
                <span className={`w-2 h-2 rounded-full mt-2 shrink-0 ${isRead ? 'bg-gray-300' : 'bg-blue-500'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {announcement.isTop && (
                      <span className="inline-flex items-center gap-0.5 text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded">
                        <Pin className="w-3 h-3" /> 置顶
                      </span>
                    )}
                    <h3 className="font-medium text-gray-800 truncate">{announcement.title}</h3>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 flex-wrap">
                    <span>{announcement.author}</span>
                    <span>{format(new Date(announcement.createdAt), 'yyyy-MM-dd HH:mm')}</span>
                    {announcement.department && (
                      <span className="inline-flex items-center gap-0.5 bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
                        <Building2 className="w-3 h-3" /> {announcement.department}
                      </span>
                    )}
                  </div>
                </div>
                {!isRead && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded shrink-0">未读</span>
                )}
              </div>
            </div>
          );
        })}
        {paged.length === 0 && (
          <div className="text-center text-gray-400 py-16">暂无公告</div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-40"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={`w-8 h-8 rounded-lg text-sm font-medium ${
                p === currentPage
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
          <button
            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-40"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {showCreate && (
        <CreateAnnouncement onClose={() => setShowCreate(false)} />
      )}
    </div>
  );
}
