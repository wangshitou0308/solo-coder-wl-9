import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  Search,
  FileText,
  BookOpen,
  Video,
  ChevronRight,
  ChevronDown,
  FolderOpen,
  Folder,
  X,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useKnowledgeStore, useAuthStore } from '@/stores';
import type { KnowledgeItem } from '@/types';
import { cn } from '@/lib/utils';
import EmptyState from '@/components/ui/EmptyState';

interface CategoryNode {
  label: string;
  key: string;
  children?: CategoryNode[];
}

const CATEGORY_TREE: CategoryNode[] = [
  {
    label: '规章制度',
    key: 'regulations',
    children: [
      { label: '人事制度', key: '人事制度' },
      { label: '行政制度', key: '行政制度' },
    ],
  },
  {
    label: '操作指南',
    key: 'guides',
    children: [
      { label: 'IT系统', key: 'IT系统' },
      { label: '技术文档', key: '技术文档' },
    ],
  },
  {
    label: '培训资料',
    key: 'training',
    children: [
      { label: '销售培训', key: '销售培训' },
    ],
  },
  {
    label: '财务制度',
    key: '财务制度',
  },
  {
    label: '安全合规',
    key: '安全合规',
  },
  {
    label: '品牌规范',
    key: '品牌规范',
  },
];

const ALL_CATEGORIES = CATEGORY_TREE.flatMap((n) =>
  n.children ? n.children.map((c) => c.key) : [n.key]
);

const TYPE_ICON: Record<KnowledgeItem['type'], React.ReactNode> = {
  document: <FileText className="h-4 w-4 text-blue-500" />,
  manual: <BookOpen className="h-4 w-4 text-green-500" />,
  video: <Video className="h-4 w-4 text-purple-500" />,
};

const TYPE_LABEL: Record<KnowledgeItem['type'], string> = {
  document: '文档',
  manual: '手册',
  video: '视频',
};

const TYPE_OPTIONS: { value: KnowledgeItem['type']; label: string }[] = [
  { value: 'document', label: '文档' },
  { value: 'manual', label: '手册' },
  { value: 'video', label: '视频' },
];

interface KnowledgeForm {
  title: string;
  category: string;
  content: string;
  type: KnowledgeItem['type'];
}

const EMPTY_FORM: KnowledgeForm = {
  title: '',
  category: '',
  content: '',
  type: 'document',
};

export default function KnowledgeBase() {
  const { items, searchItems, getByCategory, addKnowledgeItem, updateKnowledgeItem, deleteKnowledgeItem } = useKnowledgeStore();
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(['regulations', 'guides', 'training'])
  );
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<KnowledgeForm>(EMPTY_FORM);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const canManage = hasPermission('manage_knowledge_base');

  const displayedItems = useMemo(() => {
    if (searchQuery.trim()) {
      return searchItems(searchQuery.trim());
    }
    if (selectedCategory) {
      return getByCategory(selectedCategory);
    }
    return items;
  }, [searchQuery, selectedCategory, items, searchItems, getByCategory]);

  const toggleNode = (key: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const selectCategory = (key: string) => {
    setSelectedCategory(key);
    setSearchQuery('');
    setExpandedDoc(null);
    setMobileMenuOpen(false);
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: selectedCategory ?? '' });
    setShowModal(true);
  };

  const openEditModal = (item: KnowledgeItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      content: item.content,
      type: item.type,
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.title.trim() || !form.category || !form.content.trim()) return;
    if (editingId) {
      updateKnowledgeItem(editingId, {
        ...form,
        updatedAt: new Date().toISOString(),
      });
    } else {
      addKnowledgeItem({
        id: `kb_${Date.now()}`,
        ...form,
        updatedAt: new Date().toISOString(),
      });
    }
    setShowModal(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    deleteKnowledgeItem(id);
    setDeleteConfirmId(null);
  };

  const updateFormField = <K extends keyof KnowledgeForm>(field: K, value: KnowledgeForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">知识库</h1>
          {canManage && (
            <button
              onClick={openAddModal}
              className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              新增
            </button>
          )}
        </div>

        <div className="mb-4 lg:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700"
          >
            <FolderOpen className="h-4 w-4" />
            {selectedCategory ?? '全部分类'}
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-6">
          <div
            className={cn(
              'w-64 shrink-0',
              'hidden lg:block',
              mobileMenuOpen && 'fixed inset-0 z-40 bg-black/40 lg:relative lg:bg-transparent',
              mobileMenuOpen && 'block'
            )}
          >
            <div
              className={cn(
                'rounded-xl border border-gray-200 bg-white p-3 h-fit',
                mobileMenuOpen && 'absolute left-4 top-4 w-64'
              )}
            >
              <div className="mb-2 flex items-center justify-between lg:hidden">
                <span className="text-sm font-medium text-gray-700">分类</span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-4 w-4 text-gray-400" />
                </button>
              </div>
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSearchQuery('');
                  setExpandedDoc(null);
                  setMobileMenuOpen(false);
                }}
                className={cn(
                  'mb-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors',
                  !selectedCategory
                    ? 'bg-blue-50 font-medium text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                <FolderOpen className="h-4 w-4" />
                全部文档
              </button>
              {CATEGORY_TREE.map((node) => (
                <CategoryItem
                  key={node.key}
                  node={node}
                  selected={selectedCategory}
                  expanded={expandedNodes}
                  onToggle={toggleNode}
                  onSelect={selectCategory}
                />
              ))}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedCategory(null);
                }}
                placeholder="搜索文档标题或内容..."
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {searchQuery.trim() && (
              <p className="mb-3 text-sm text-gray-500">
                搜索 "{searchQuery}" 找到 {displayedItems.length} 条结果
              </p>
            )}

            <div className="space-y-2">
              {displayedItems.length === 0 && (
                <EmptyState
                  title="未找到相关文档"
                  description="尝试更换关键词或分类筛选"
                />
              )}
              {displayedItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-gray-200 bg-white overflow-hidden"
                >
                  <button
                    onClick={() =>
                      setExpandedDoc(expandedDoc === item.id ? null : item.id)
                    }
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors"
                  >
                    {TYPE_ICON[item.type]}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5',
                            item.type === 'document' && 'bg-blue-50 text-blue-600',
                            item.type === 'manual' && 'bg-green-50 text-green-600',
                            item.type === 'video' && 'bg-purple-50 text-purple-600'
                          )}
                        >
                          {TYPE_LABEL[item.type]}
                        </span>
                        <span>{item.category}</span>
                        <span>
                          {format(new Date(item.updatedAt), 'yyyy-MM-dd', {
                            locale: zhCN,
                          })}
                        </span>
                      </div>
                    </div>
                    {canManage && (
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          title="编辑"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(item.id)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <ChevronRight
                      className={cn(
                        'h-4 w-4 text-gray-300 transition-transform',
                        expandedDoc === item.id && 'rotate-90'
                      )}
                    />
                  </button>
                  {expandedDoc === item.id && (
                    <div className="border-t border-gray-100 px-4 py-4">
                      <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap">
                        {item.content}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">{editingId ? '编辑知识条目' : '新增知识条目'}</h2>
              <button className="p-1 text-gray-400 hover:text-gray-600" onClick={() => setShowModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">标题</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => updateFormField('title', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入标题"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                <select
                  value={form.category}
                  onChange={(e) => updateFormField('category', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">请选择分类</option>
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
                <select
                  value={form.type}
                  onChange={(e) => updateFormField('type', e.target.value as KnowledgeItem['type'])}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
                <textarea
                  value={form.content}
                  onChange={(e) => updateFormField('content', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[160px] resize-y"
                  placeholder="请输入内容"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100">
              <button
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 rounded-lg"
                onClick={() => setShowModal(false)}
              >
                取消
              </button>
              <button
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!form.title.trim() || !form.category || !form.content.trim()}
                onClick={handleSubmit}
              >
                {editingId ? '保存' : '添加'}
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
            <p className="text-sm text-gray-500 mb-6">确定要删除该知识条目吗？此操作不可撤销。</p>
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

function CategoryItem({
  node,
  selected,
  expanded,
  onToggle,
  onSelect,
}: {
  node: CategoryNode;
  selected: string | null;
  expanded: Set<string>;
  onToggle: (key: string) => void;
  onSelect: (key: string) => void;
}) {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expanded.has(node.key);
  const isLeafSelected = selected === node.key;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => onToggle(node.key)}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
          )}
          <Folder className="h-4 w-4 text-gray-400" />
          {node.label}
        </button>
        {isExpanded && (
          <div className="ml-4">
            {node.children!.map((child) => (
              <button
                key={child.key}
                onClick={() => onSelect(child.key)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                  selected === child.key
                    ? 'bg-blue-50 font-medium text-blue-700'
                    : 'text-gray-500 hover:bg-gray-50'
                )}
              >
                <FolderOpen className="h-3.5 w-3.5" />
                {child.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(node.key)}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors',
        isLeafSelected
          ? 'bg-blue-50 font-medium text-blue-700'
          : 'text-gray-600 hover:bg-gray-50'
      )}
    >
      <FolderOpen className="h-4 w-4 text-gray-400" />
      {node.label}
    </button>
  );
}
