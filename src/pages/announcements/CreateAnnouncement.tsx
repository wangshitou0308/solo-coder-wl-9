import { useState } from 'react';
import { X } from 'lucide-react';
import { useAuthStore, useAnnouncementStore } from '@/stores';
import { DEPARTMENTS } from '@/types';
import type { Announcement } from '@/types';

const TYPE_OPTIONS: { value: Announcement['type']; label: string }[] = [
  { value: 'news', label: '新闻' },
  { value: 'notice', label: '通知公告' },
  { value: 'regulation', label: '规章制度' },
];

interface CreateAnnouncementProps {
  onClose: () => void;
}

export default function CreateAnnouncement({ onClose }: CreateAnnouncementProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const addAnnouncement = useAnnouncementStore((s) => s.addAnnouncement);

  const [type, setType] = useState<Announcement['type']>('notice');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isTop, setIsTop] = useState(false);
  const [selectedDepts, setSelectedDepts] = useState<string[]>([]);

  const toggleDept = (dept: string) => {
    setSelectedDepts((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
  };

  const handleSubmit = () => {
    if (!title.trim() || !content.trim() || !currentUser) return;

    const newAnnouncement: Announcement = {
      id: `ann_${Date.now()}`,
      type,
      title: title.trim(),
      content: content.trim(),
      author: currentUser.name,
      department: selectedDepts.length > 0 ? selectedDepts.join('、') : undefined,
      isTop,
      readBy: [],
      createdAt: new Date().toISOString(),
    };

    addAnnouncement(newAnnouncement);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">新建公告</h2>
          <button className="p-1 text-gray-400 hover:text-gray-600" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">公告类型</label>
            <select
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={type}
              onChange={(e) => setType(e.target.value as Announcement['type'])}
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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
            <textarea
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[160px] resize-y"
              placeholder="请输入公告内容"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isTop"
              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              checked={isTop}
              onChange={(e) => setIsTop(e.target.checked)}
            />
            <label htmlFor="isTop" className="text-sm text-gray-700">置顶公告</label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">推送部门（不选则全员可见）</label>
            <div className="flex flex-wrap gap-2">
              {DEPARTMENTS.map((dept) => (
                <button
                  key={dept}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    selectedDepts.includes(dept)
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
            onClick={onClose}
          >
            取消
          </button>
          <button
            className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!title.trim() || !content.trim()}
            onClick={handleSubmit}
          >
            发布
          </button>
        </div>
      </div>
    </div>
  );
}
