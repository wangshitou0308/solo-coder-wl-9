import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  Circle,
  User,
  MessageSquare,
} from 'lucide-react';
import { useLeaveStore, useAuthStore } from '@/stores';
import { LEAVE_TYPE_LABELS } from '@/types';
import type { ApprovalNode } from '@/types';
import { cn } from '@/lib/utils';

const STATUS_LABELS = {
  pending: '审批中',
  approved: '已通过',
  rejected: '已驳回',
} as const;

const STATUS_BADGE = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
} as const;

const NODE_STATUS_ICON = {
  approved: <CheckCircle2 className="h-5 w-5 text-green-500" />,
  rejected: <XCircle className="h-5 w-5 text-red-500" />,
  pending: <Circle className="h-5 w-5 text-yellow-400" />,
  forwarded: <Circle className="h-5 w-5 text-blue-400" />,
} as const;

export default function LeaveDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { applications, approveLeave, rejectLeave } = useLeaveStore();
  const { currentUser } = useAuthStore();
  const [comment, setComment] = useState('');
  const [actionError, setActionError] = useState('');

  const application = applications.find((a) => a.id === id);

  if (!application) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-gray-500">未找到该申请记录</p>
          <button
            onClick={() => navigate('/leave')}
            className="mt-4 text-sm text-blue-600 hover:underline"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  const canApprove =
    currentUser &&
    application.approvalChain.some(
      (n) => n.userId === currentUser.id && n.status === 'pending'
    );

  const handleApprove = () => {
    if (!currentUser) return;
    approveLeave(application.id, comment || undefined);
    setComment('');
    setActionError('');
  };

  const handleReject = () => {
    if (!currentUser) return;
    if (!comment.trim()) {
      setActionError('驳回时必须填写意见');
      return;
    }
    rejectLeave(application.id, comment);
    setComment('');
    setActionError('');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => navigate('/leave')}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">申请详情</h1>
          <span
            className={cn(
              'ml-auto rounded-md px-2.5 py-1 text-xs font-medium',
              STATUS_BADGE[application.status]
            )}
          >
            {STATUS_LABELS[application.status]}
          </span>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">
              申请信息
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <InfoItem label="申请人" value={application.applicantName} />
              <InfoItem label="部门" value={application.department} />
              <InfoItem
                label="申请类型"
                value={LEAVE_TYPE_LABELS[application.type]}
              />
              <InfoItem
                label="半天假"
                value={application.isHalfDay ? '是' : '否'}
              />
              <InfoItem
                label="开始日期"
                value={format(new Date(application.startDate), 'yyyy年MM月dd日', { locale: zhCN })}
              />
              <InfoItem
                label="结束日期"
                value={format(new Date(application.endDate), 'yyyy年MM月dd日', { locale: zhCN })}
              />
              {application.remainingAnnualLeave !== undefined && (
                <InfoItem
                  label="年假余额"
                  value={`${application.remainingAnnualLeave} 天`}
                />
              )}
            </div>
            <div className="mt-4 border-t border-gray-100 pt-4">
              <p className="mb-1 text-xs text-gray-400">申请原因</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {application.reason}
              </p>
            </div>
            {application.attachment && (
              <div className="mt-3 border-t border-gray-100 pt-3">
                <p className="mb-1 text-xs text-gray-400">附件</p>
                <span className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline cursor-pointer">
                  📎 {application.attachment.split('/').pop()}
                </span>
              </div>
            )}
            <div className="mt-3 border-t border-gray-100 pt-3">
              <p className="text-xs text-gray-400">
                提交时间：{format(new Date(application.createdAt), 'yyyy-MM-dd HH:mm', { locale: zhCN })}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">
              审批流程
            </h2>
            <div className="space-y-0">
              {application.approvalChain.map((node, idx) => (
                <ApprovalStep key={idx} node={node} isLast={idx === application.approvalChain.length - 1} />
              ))}
            </div>
          </div>

          {canApprove && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
              <h2 className="mb-3 text-sm font-semibold text-blue-800">
                审批操作
              </h2>
              <textarea
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setActionError('');
                }}
                rows={3}
                placeholder="请输入审批意见（驳回时必填）..."
                className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {actionError && (
                <p className="mt-1.5 text-xs text-red-500">{actionError}</p>
              )}
              <div className="mt-3 flex items-center gap-3">
                <button
                  onClick={handleApprove}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  同意
                </button>
                <button
                  onClick={handleReject}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition-colors"
                >
                  <XCircle className="h-4 w-4" />
                  驳回
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  );
}

function ApprovalStep({
  node,
  isLast,
}: {
  node: ApprovalNode;
  isLast: boolean;
}) {
  return (
    <div className={cn('flex gap-3', !isLast && 'pb-4')}>
      <div className="flex flex-col items-center">
        {NODE_STATUS_ICON[node.status]}
        {!isLast && <div className="mt-1 h-full w-px bg-gray-200" />}
      </div>
      <div className="flex-1 min-w-0 pt-0.5">
        <div className="flex items-center gap-2">
          <User className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-sm font-medium text-gray-800">
            {node.userName}
          </span>
          <span className="text-xs text-gray-400">{node.role}</span>
        </div>
        {node.comment && (
          <div className="mt-1 flex items-start gap-1">
            <MessageSquare className="mt-0.5 h-3 w-3 text-gray-400" />
            <p className="text-xs text-gray-500">{node.comment}</p>
          </div>
        )}
        {node.timestamp && (
          <p className="mt-0.5 text-xs text-gray-400">
            <Clock className="inline h-3 w-3 mr-1" />
            {format(new Date(node.timestamp), 'yyyy-MM-dd HH:mm', { locale: zhCN })}
          </p>
        )}
      </div>
    </div>
  );
}
