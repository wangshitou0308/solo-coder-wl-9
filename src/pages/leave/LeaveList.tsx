import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  Plus,
  ChevronDown,
  CalendarDays,
  Clock,
  FileText,
  Filter,
} from 'lucide-react';
import { useLeaveStore, useAuthStore } from '@/stores';
import { LEAVE_TYPE_LABELS } from '@/types';
import type { LeaveApplication } from '@/types';
import { cn } from '@/lib/utils';
import EmptyState from '@/components/ui/EmptyState';

const ANNUAL_LEAVE_TOTAL = 10;

type TabKey = 'my' | 'approval';
type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';

const STATUS_LABELS: Record<LeaveApplication['status'], string> = {
  pending: '审批中',
  approved: '已通过',
  rejected: '已驳回',
};

const STATUS_COLORS: Record<LeaveApplication['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

const TYPE_COLORS: Record<LeaveApplication['type'], string> = {
  annual: 'bg-blue-100 text-blue-700',
  personal: 'bg-purple-100 text-purple-700',
  sick: 'bg-orange-100 text-orange-700',
  marriage: 'bg-pink-100 text-pink-700',
  maternity: 'bg-rose-100 text-rose-700',
  overtime: 'bg-indigo-100 text-indigo-700',
};

export default function LeaveList() {
  const navigate = useNavigate();
  const { applications } = useLeaveStore();
  const { currentUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabKey>('my');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showDropdown, setShowDropdown] = useState(false);

  const remainingAnnual = currentUser
    ? useLeaveStore.getState().calculateRemainingAnnualLeave(currentUser.id)
    : ANNUAL_LEAVE_TOTAL;
  const usedAnnual = ANNUAL_LEAVE_TOTAL - remainingAnnual;

  const myApplications = currentUser
    ? applications.filter((a) => a.applicantId === currentUser.id)
    : [];

  const pendingApproval = currentUser
    ? applications.filter((a) => {
        if (a.status !== 'pending') return false;
        const firstPending = a.approvalChain.find((n) => n.status === 'pending');
        return firstPending?.userId === currentUser.id;
      })
    : [];

  const filteredList = (() => {
    const list = activeTab === 'my' ? myApplications : pendingApproval;
    if (statusFilter === 'all') return list;
    return list.filter((a) => a.status === statusFilter);
  })();

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold text-gray-900">请假 / 加班管理</h1>
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              新建申请
              <ChevronDown className="h-4 w-4" />
            </button>
            {showDropdown && (
              <div className="absolute right-0 z-10 mt-2 w-44 rounded-lg border border-gray-200 bg-white shadow-lg">
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    navigate('/leave/new?type=leave');
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                >
                  <FileText className="h-4 w-4 text-blue-500" />
                  请假申请
                </button>
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    navigate('/leave/new?type=overtime');
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                >
                  <Clock className="h-4 w-4 text-indigo-500" />
                  加班申请
                </button>
              </div>
            )}
          </div>
        </div>

        {currentUser && (
          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-800">
                年假余额
              </span>
              <span className="text-sm text-blue-700">
                已用 {usedAnnual} 天 / 总计 {ANNUAL_LEAVE_TOTAL} 天
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-blue-200">
              <div
                className="h-2.5 rounded-full bg-blue-600 transition-all"
                style={{
                  width: `${(usedAnnual / ANNUAL_LEAVE_TOTAL) * 100}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-xs text-blue-600">
              剩余 {remainingAnnual} 天
            </p>
          </div>
        )}

        <div className="mb-4 flex items-center gap-4 border-b border-gray-200">
          {(['my', 'approval'] as TabKey[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'border-b-2 px-1 pb-3 text-sm font-medium transition-colors',
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              )}
            >
              {tab === 'my' ? '我的申请' : '待我审批'}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2 pb-3">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-md border border-gray-200 bg-white px-2 py-1 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部状态</option>
              <option value="pending">审批中</option>
              <option value="approved">已通过</option>
              <option value="rejected">已驳回</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filteredList.length === 0 && (
            <EmptyState
              title="暂无申请记录"
              description="您还没有提交过请假或加班申请"
            />
          )}
          {filteredList.map((app) => (
            <LeaveCard
              key={app.id}
              application={app}
              onClick={() => navigate(`/leave/${app.id}`)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function LeaveCard({
  application,
  onClick,
}: {
  application: LeaveApplication;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
                TYPE_COLORS[application.type]
              )}
            >
              {LEAVE_TYPE_LABELS[application.type]}
            </span>
            <span
              className={cn(
                'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
                STATUS_COLORS[application.status]
              )}
            >
              {STATUS_LABELS[application.status]}
            </span>
            {application.isHalfDay && (
              <span className="text-xs text-gray-400">半天</span>
            )}
          </div>
          <div className="mb-1 flex items-center gap-1.5 text-sm text-gray-600">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>
              {format(new Date(application.startDate), 'MM/dd', {
                locale: zhCN,
              })}
              {' — '}
              {format(new Date(application.endDate), 'MM/dd', {
                locale: zhCN,
              })}
            </span>
          </div>
          <p className="truncate text-sm text-gray-500">
            {application.reason}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs text-gray-400">
            {application.applicantName}
          </p>
          <p className="text-xs text-gray-400">
            {application.department}
          </p>
        </div>
      </div>
    </button>
  );
}
