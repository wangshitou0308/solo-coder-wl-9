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
} from 'lucide-react';
import { useKnowledgeStore } from '@/stores';
import type { KnowledgeItem } from '@/types';
import { cn } from '@/lib/utils';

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

export default function KnowledgeBase() {
  const { items, searchItems, getByCategory } = useKnowledgeStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(['regulations', 'guides', 'training'])
  );
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">知识库</h1>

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
                <div className="py-16 text-center text-gray-400">
                  未找到相关文档
                </div>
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
