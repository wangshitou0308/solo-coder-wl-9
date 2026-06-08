import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Palmtree,
  UserX,
  HeartPulse,
  Heart,
  Baby,
  Clock,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { useLeaveStore, useAuthStore } from '@/stores';
import { LEAVE_TYPE_LABELS } from '@/types';
import type { LeaveApplication } from '@/types';
import { cn } from '@/lib/utils';

const ANNUAL_LEAVE_TOTAL = 10;

interface LeaveTypeOption {
  value: LeaveApplication['type'];
  label: string;
  icon: React.ReactNode;
  color: string;
  group: 'leave' | 'overtime';
}

const LEAVE_OPTIONS: LeaveTypeOption[] = [
  { value: 'annual', label: '年假', icon: <Palmtree className="h-5 w-5" />, color: 'bg-blue-50 border-blue-200 text-blue-700 ring-blue-100', group: 'leave' },
  { value: 'personal', label: '事假', icon: <UserX className="h-5 w-5" />, color: 'bg-purple-50 border-purple-200 text-purple-700 ring-purple-100', group: 'leave' },
  { value: 'sick', label: '病假', icon: <HeartPulse className="h-5 w-5" />, color: 'bg-orange-50 border-orange-200 text-orange-700 ring-orange-100', group: 'leave' },
  { value: 'marriage', label: '婚假', icon: <Heart className="h-5 w-5" />, color: 'bg-pink-50 border-pink-200 text-pink-700 ring-pink-100', group: 'leave' },
  { value: 'maternity', label: '产假', icon: <Baby className="h-5 w-5" />, color: 'bg-rose-50 border-rose-200 text-rose-700 ring-rose-100', group: 'leave' },
  { value: 'overtime', label: '加班', icon: <Clock className="h-5 w-5" />, color: 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-indigo-100', group: 'overtime' },
];

export default function LeaveForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type');
  const { addLeave } = useLeaveStore();
  const { currentUser } = useAuthStore();

  const [selectedType, setSelectedType] = useState<LeaveApplication['type'] | null>(
    initialType === 'overtime' ? 'overtime' : null
  );
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const remainingAnnual = currentUser
    ? useLeaveStore.getState().calculateRemainingAnnualLeave(currentUser.id)
    : ANNUAL_LEAVE_TOTAL;

  const leaveOptions = useMemo(
    () =>
      initialType === 'overtime'
        ? LEAVE_OPTIONS.filter((o) => o.group === 'overtime')
        : LEAVE_OPTIONS.filter((o) => o.group === 'leave'),
    [initialType]
  );

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!selectedType) newErrors.type = '请选择申请类型';
    if (!startDate) newErrors.startDate = '请选择开始日期';
    if (!endDate) newErrors.endDate = '请选择结束日期';
    if (startDate && endDate && startDate > endDate) {
      newErrors.dateRange = '结束日期不能早于开始日期';
    }
    if (!reason.trim()) newErrors.reason = '请填写申请原因';
    if (
      selectedType === 'annual' &&
      startDate &&
      endDate &&
      currentUser
    ) {
      const days = isHalfDay
        ? 0.5
        : Math.ceil(
            (new Date(endDate).getTime() - new Date(startDate).getTime()) /
              (1000 * 60 * 60 * 24)
          ) + 1;
      if (days > remainingAnnual) {
        newErrors.annual = `年假余额不足，剩余 ${remainingAnnual} 天，申请 ${days} 天`;
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate() || !currentUser) return;

    const newApp: LeaveApplication = {
      id: `la${Date.now()}`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      department: currentUser.department,
      type: selectedType!,
      startDate,
      endDate,
      isHalfDay,
      reason: reason.trim(),
      approvalChain: [
        {
          role: '部门负责人',
          userId: 'e010',
          userName: '郑丽',
          status: 'pending',
        },
      ],
      status: 'pending',
      remainingAnnualLeave:
        selectedType === 'annual' ? remainingAnnual : undefined,
      createdAt: new Date().toISOString(),
    };

    addLeave(newApp);
    navigate('/leave');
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
          <h1 className="text-xl font-bold text-gray-900">
            {initialType === 'overtime' ? '新建加班申请' : '新建请假申请'}
          </h1>
        </div>

        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              申请类型
            </label>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {leaveOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setSelectedType(opt.value);
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.type;
                      delete next.annual;
                      return next;
                    });
                  }}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all',
                    selectedType === opt.value
                      ? opt.color + ' ring-2'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                  )}
                >
                  {opt.icon}
                  <span className="text-xs font-medium">
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
            {errors.type && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                <AlertCircle className="h-3 w-3" />
                {errors.type}
              </p>
            )}
          </div>

          {selectedType === 'annual' && (
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
              <p className="text-sm text-blue-800">
                年假余额：<span className="font-semibold">{remainingAnnual}</span> 天 / 共 {ANNUAL_LEAVE_TOTAL} 天
              </p>
            </div>
          )}
          {errors.annual && (
            <p className="flex items-center gap-1 text-sm text-red-500">
              <AlertCircle className="h-4 w-4" />
              {errors.annual}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                开始日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.startDate;
                    delete next.dateRange;
                    return next;
                  });
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.startDate && (
                <p className="mt-1 text-xs text-red-500">{errors.startDate}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                结束日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.endDate;
                    delete next.dateRange;
                    return next;
                  });
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.endDate && (
                <p className="mt-1 text-xs text-red-500">{errors.endDate}</p>
              )}
            </div>
          </div>
          {errors.dateRange && (
            <p className="flex items-center gap-1 text-sm text-red-500">
              <AlertCircle className="h-4 w-4" />
              {errors.dateRange}
            </p>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="halfDay"
              checked={isHalfDay}
              onChange={(e) => setIsHalfDay(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="halfDay" className="text-sm text-gray-700">
              仅请半天假
            </label>
            {isHalfDay && selectedType === 'annual' && (
              <span className="text-xs text-blue-500">半天假按0.5天扣减</span>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              申请原因 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.reason;
                  return next;
                });
              }}
              rows={4}
              placeholder="请详细说明请假/加班原因..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            {errors.reason && (
              <p className="mt-1 text-xs text-red-500">{errors.reason}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              附件上传
            </label>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-2.5 text-sm text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
            >
              <Upload className="h-4 w-4" />
              点击上传附件（病假证明等）
            </button>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              onClick={() => navigate('/leave')}
              className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSubmit}
              className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              提交申请
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
