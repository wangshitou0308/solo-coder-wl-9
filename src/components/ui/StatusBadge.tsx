import { cn } from '@/lib/utils';

type StatusVariant = 'pending' | 'approved' | 'rejected' | 'settled' | 'in_progress';

interface StatusBadgeProps {
  status: StatusVariant;
  label?: string;
}

const statusConfig: Record<StatusVariant, { label: string; className: string }> = {
  pending: {
    label: '待审批',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  approved: {
    label: '已通过',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  rejected: {
    label: '已拒绝',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
  settled: {
    label: '已结算',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  in_progress: {
    label: '进行中',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
};

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.className
      )}
    >
      <span
        className={cn(
          'mr-1.5 h-1.5 w-1.5 rounded-full',
          status === 'pending' && 'bg-amber-500',
          status === 'approved' && 'bg-emerald-500',
          status === 'rejected' && 'bg-red-500',
          status === 'settled' && 'bg-blue-500',
          status === 'in_progress' && 'bg-purple-500'
        )}
      />
      {label ?? config.label}
    </span>
  );
}
