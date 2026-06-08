import { Check, X, Clock, ChevronRight } from 'lucide-react';
import type { ApprovalNode } from '@/types';
import { cn } from '@/lib/utils';

interface ApprovalTimelineProps {
  approvalChain: ApprovalNode[];
}

export default function ApprovalTimeline({ approvalChain }: ApprovalTimelineProps) {
  return (
    <div className="space-y-0">
      {approvalChain.map((node, index) => {
        const isLast = index === approvalChain.length - 1;
        return (
          <div key={index} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2',
                  node.status === 'approved' && 'border-emerald-500 bg-emerald-50 text-emerald-600',
                  node.status === 'rejected' && 'border-red-500 bg-red-50 text-red-600',
                  node.status === 'pending' && 'border-amber-400 bg-amber-50 text-amber-500',
                  node.status === 'forwarded' && 'border-blue-500 bg-blue-50 text-blue-600'
                )}
              >
                {node.status === 'approved' && <Check className="h-3.5 w-3.5" />}
                {node.status === 'rejected' && <X className="h-3.5 w-3.5" />}
                {node.status === 'pending' && <Clock className="h-3.5 w-3.5" />}
                {node.status === 'forwarded' && <ChevronRight className="h-3.5 w-3.5" />}
              </div>
              {!isLast && (
                <div
                  className={cn(
                    'w-0.5 flex-1 min-h-[24px]',
                    node.status === 'approved' ? 'bg-emerald-300' : 'bg-slate-200'
                  )}
                />
              )}
            </div>
            <div className={cn('pb-4', isLast && 'pb-0')}>
              <p className="text-sm font-medium text-slate-700">
                {node.role} - {node.userName}
              </p>
              <p
                className={cn(
                  'text-xs mt-0.5',
                  node.status === 'approved' && 'text-emerald-600',
                  node.status === 'rejected' && 'text-red-600',
                  node.status === 'pending' && 'text-amber-600',
                  node.status === 'forwarded' && 'text-blue-600'
                )}
              >
                {node.status === 'approved' && '已通过'}
                {node.status === 'rejected' && '已拒绝'}
                {node.status === 'pending' && '待审批'}
                {node.status === 'forwarded' && '已转交'}
                {node.timestamp && ` · ${node.timestamp}`}
              </p>
              {node.comment && (
                <p className="mt-1 text-xs text-slate-500 bg-slate-50 rounded px-2 py-1">
                  {node.comment}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
