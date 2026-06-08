import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  ClipboardList,
  Plane,
  CalendarOff,
  Shield,
  CheckCircle2,
  XCircle,
  Forward,
  Inbox,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTodoStore, useBusinessTripStore, useLeaveStore, useSocialInsuranceStore, useAuthStore } from '@/stores';
import type { TodoItem } from '@/stores/todoStore';

type TabKey = 'all' | 'businessTrip' | 'leave' | 'socialInsurance';

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'all', label: '全部', icon: <ClipboardList className="w-4 h-4" /> },
  { key: 'businessTrip', label: '出差审批', icon: <Plane className="w-4 h-4" /> },
  { key: 'leave', label: '请假审批', icon: <CalendarOff className="w-4 h-4" /> },
  { key: 'socialInsurance', label: '社保审批', icon: <Shield className="w-4 h-4" /> },
];

const TYPE_ICON: Record<TodoItem['type'], React.ReactNode> = {
  businessTrip: <Plane className="w-5 h-5 text-blue-500" />,
  leave: <CalendarOff className="w-5 h-5 text-orange-500" />,
  socialInsurance: <Shield className="w-5 h-5 text-green-500" />,
};

const TYPE_LABEL: Record<TodoItem['type'], string> = {
  businessTrip: '出差',
  leave: '请假',
  socialInsurance: '社保',
};

const TYPE_BADGE_COLOR: Record<TodoItem['type'], string> = {
  businessTrip: 'bg-blue-50 text-blue-700',
  leave: 'bg-orange-50 text-orange-700',
  socialInsurance: 'bg-green-50 text-green-700',
};

function getDetailPath(item: TodoItem): string {
  switch (item.type) {
    case 'businessTrip': return `/business-trips/${item.id}`;
    case 'leave': return `/leaves/${item.id}`;
    case 'socialInsurance': return `/social-insurance/${item.id}`;
  }
}

export default function TodoCenter() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const pendingItems = useTodoStore((s) => s.pendingApprovals());
  const approveTrip = useBusinessTripStore((s) => s.approveTrip);
  const rejectTrip = useBusinessTripStore((s) => s.rejectTrip);
  const forwardTrip = useBusinessTripStore((s) => s.forwardTrip);
  const approveLeave = useLeaveStore((s) => s.approveLeave);
  const rejectLeave = useLeaveStore((s) => s.rejectLeave);
  const reviewSI = useSocialInsuranceStore((s) => s.reviewApplication);

  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [actionState, setActionState] = useState<{
    id: string;
    action: 'approve' | 'reject';
    type: TodoItem['type'];
  } | null>(null);
  const [comment, setComment] = useState('');

  const filtered = activeTab === 'all'
    ? pendingItems
    : pendingItems.filter((i) => i.type === activeTab);

  const counts = {
    all: pendingItems.length,
    businessTrip: pendingItems.filter((i) => i.type === 'businessTrip').length,
    leave: pendingItems.filter((i) => i.type === 'leave').length,
    socialInsurance: pendingItems.filter((i) => i.type === 'socialInsurance').length,
  };

  function handleConfirm() {
    if (!actionState) return;
    const { id, action, type } = actionState;
    if (type === 'businessTrip') {
      action === 'approve' ? approveTrip(id, comment || undefined) : rejectTrip(id, comment || undefined);
    } else if (type === 'leave') {
      action === 'approve' ? approveLeave(id, comment || undefined) : rejectLeave(id, comment || undefined);
    } else if (type === 'socialInsurance') {
      reviewSI(id, action === 'approve' ? 'approved' : 'rejected', comment || undefined);
    }
    setActionState(null);
    setComment('');
  }

  function handleForward(id: string, type: TodoItem['type']) {
    if (type === 'businessTrip') {
      forwardTrip(id);
    }
  }

  function getTripAmount(tripId: string): number | null {
    const trip = useBusinessTripStore.getState().trips.find((t) => t.id === tripId);
    return trip ? trip.totalEstimated : null;
  }

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">待审批中心</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: '待审批总数', count: counts.all, icon: <ClipboardList className="w-6 h-6" />, color: 'text-blue-600 bg-blue-50' },
          { label: '出差审批', count: counts.businessTrip, icon: <Plane className="w-6 h-6" />, color: 'text-indigo-600 bg-indigo-50' },
          { label: '请假审批', count: counts.leave, icon: <CalendarOff className="w-6 h-6" />, color: 'text-orange-600 bg-orange-50' },
          { label: '社保审批', count: counts.socialInsurance, icon: <Shield className="w-6 h-6" />, color: 'text-green-600 bg-green-50' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 flex items-center gap-3">
            <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', card.color)}>
              {card.icon}
            </div>
            <div>
              <div className="text-sm text-gray-500">{card.label}</div>
              <div className="text-2xl font-bold text-gray-900">{card.count}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200 pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            {tab.icon}
            {tab.label}
            {counts[tab.key] > 0 && (
              <span className={cn(
                'ml-1 px-1.5 py-0.5 text-xs rounded-full',
                activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'
              )}>
                {counts[tab.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Inbox className="w-16 h-16 mb-4" />
          <p className="text-lg">暂无待审批事项</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const amount = item.type === 'businessTrip' ? getTripAmount(item.id) : null;
            const isActionTarget = actionState?.id === item.id;

            return (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
              >
                <div
                  className="flex items-start gap-4 cursor-pointer"
                  onClick={() => navigate(getDetailPath(item))}
                >
                  <div className="mt-1">{TYPE_ICON[item.type]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', TYPE_BADGE_COLOR[item.type])}>
                        {TYPE_LABEL[item.type]}
                      </span>
                      <span className="text-xs text-gray-400">
                        {format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm', { locale: zhCN })}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 mb-1">{item.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>申请人：{item.applicantName}</span>
                      <span>部门：{item.department}</span>
                      {amount !== null && (
                        <span className="text-blue-600 font-medium">预估费用：¥{amount.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 ml-9">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActionState({ id: item.id, action: 'approve', type: item.type });
                      setComment('');
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    通过
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActionState({ id: item.id, action: 'reject', type: item.type });
                      setComment('');
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    驳回
                  </button>
                  {item.type === 'businessTrip' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleForward(item.id, item.type);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                    >
                      <Forward className="w-4 h-4" />
                      转发
                    </button>
                  )}
                </div>

                {isActionTarget && (
                  <div className="mt-4 ml-9 p-4 bg-gray-50 rounded-lg border border-gray-200" onClick={(e) => e.stopPropagation()}>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="请输入审批意见（可选）"
                      className="w-full border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={handleConfirm}
                        className={cn(
                          'px-4 py-1.5 rounded-md text-sm font-medium text-white transition-colors',
                          actionState.action === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                        )}
                      >
                        确认{actionState.action === 'approve' ? '通过' : '驳回'}
                      </button>
                      <button
                        onClick={() => { setActionState(null); setComment(''); }}
                        className="px-4 py-1.5 rounded-md text-sm font-medium text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
