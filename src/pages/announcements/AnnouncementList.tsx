import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Pin, Building2, ChevronLeft, ChevronRight, Pencil, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import { useAuthStore, useAnnouncementStore } from '@/stores';
import { DEPARTMENTS } from '@/types';
import type { Announcement } from '@/types';
import EmptyState from '@/components/ui/EmptyState';
import CreateAnnouncement from './CreateAnnouncement';

const TABS: { key: Announcement['type']; label: string }[] = [
  { key: 'news', label: '新闻' },
  { key: 'notice', label: '通知公告' },
  { key: 'regulation', label: '规章制度' },
];

const TYPE_OPTIONS: { value: Announcement['type']; label: string }[] = [
  { value: 'news', label: '新闻' },
  { value: 'notice', label: '通知公告' },
  { value: 'regulation', label: '规章制度' },
];

const PAGE_SIZE = 8;

export default function AnnouncementList() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const { items, getByType, updateAnnouncement, deleteAnnouncement } = useAnnouncementStore();

  const [activeTab, setActiveTab] = useState<Announcement['type']>('news');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);

  const [editItem, setEditItem] = useState<Announcement | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [editType, setEditType] = useState<Announcement['type']>('notice');
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editIsTop, setEditIsTop] = useState(false);
  const [editSelectedDepts, setEditSelectedDepts] = useState<string[]>([]);

  const canManage = hasPermission('manage_announcements');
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

  const openEditModal = (item: Announcement) => {
    setEditItem(item);
    setEditType(item.type);
    setEditTitle(item.title);
    setEditContent(item.content);
    setEditIsTop(item.isTop);
    setEditSelectedDepts(item.department ? item.department.split('、') : []);
  };

  const handleEditSubmit = () => {
    if (!editItem || !editTitle.trim() || !editContent.trim()) return;
    updateAnnouncement(editItem.id, {
      type: editType,
      title: editTitle.trim(),
      content: editContent.trim(),
      isTop: editIsTop,
      department: editSelectedDepts.length > 0 ? editSelectedDepts.join('、') : undefined,
    });
    setEditItem(null);
  };

  const toggleDept = (dept: string) => {
    setEditSelectedDepts((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
  };

  const handleDelete = (id: string) => {
    deleteAnnouncement(id);
    setDeleteConfirmId(null);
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
                {canManage && (
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => openEditModal(announcement)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="编辑"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(announcement.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {paged.length === 0 && (
          <EmptyState
            title="暂无公告"
            description="当前分类下暂无公告内容"
          />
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

      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setEditItem(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">编辑公告</h2>
              <button className="p-1 text-gray-400 hover:text-gray-600" onClick={() => setEditItem(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">公告类型</label>
                <select
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editType}
                  onChange={(e) => setEditType(e.target.value as Announcement['type'])}
                >
                  {TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">标题</label>
                <input
                  type="text"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入公告标题"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
                <textarea
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[160px] resize-y"
                  placeholder="请输入公告内容"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="editIsTop"
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  checked={editIsTop}
                  onChange={(e) => setEditIsTop(e.target.checked)}
                />
                <label htmlFor="editIsTop" className="text-sm text-gray-700">置顶公告</label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">推送部门（不选则全员可见）</label>
                <div className="flex flex-wrap gap-2">
                  {DEPARTMENTS.map((dept) => (
                    <button
                      key={dept}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        editSelectedDepts.includes(dept)
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                      }`}
                      onClick={() => toggleDept(dept)}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100">
              <button
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 rounded-lg"
                onClick={() => setEditItem(null)}
              >
                取消
              </button>
              <button
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!editTitle.trim() || !editContent.trim()}
                onClick={handleEditSubmit}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">确认删除</h3>
            <p className="text-sm text-gray-500 mb-6">确定要删除该公告吗？此操作不可撤销。</p>
            <div className="flex items-center justify-end gap-3">
              <button className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50" onClick={() => setDeleteConfirmId(null)}>取消</button>
              <button className="px-4 py-2 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600" onClick={() => handleDelete(deleteConfirmId)}>删除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
