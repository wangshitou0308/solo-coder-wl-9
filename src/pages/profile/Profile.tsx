import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  User,
  FileText,
  Bell,
  Pencil,
  Check,
  X,
  Plane,
  CalendarOff,
  Shield,
  Eye,
  CheckCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import EmptyState from '@/components/ui/EmptyState';
import {
  useAuthStore,
  useEmployeeStore,
  useBusinessTripStore,
  useLeaveStore,
  useSocialInsuranceStore,
  useNotificationStore,
} from '@/stores';
import { LEAVE_TYPE_LABELS } from '@/types';
import type { LeaveApplication, BusinessTrip, SocialInsuranceApplication } from '@/types';

type ProfileTab = 'info' | 'applications' | 'notifications';

const TABS: { key: ProfileTab; label: string; icon: React.ReactNode }[] = [
  { key: 'info', label: '个人信息', icon: <User className="w-4 h-4" /> },
  { key: 'applications', label: '我的申请', icon: <FileText className="w-4 h-4" /> },
  { key: 'notifications', label: '消息通知', icon: <Bell className="w-4 h-4" /> },
];

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  pending: { label: '待审批', className: 'bg-yellow-50 text-yellow-700' },
  approved: { label: '已通过', className: 'bg-green-50 text-green-700' },
  rejected: { label: '已驳回', className: 'bg-red-50 text-red-700' },
  settled: { label: '已结算', className: 'bg-blue-50 text-blue-700' },
};

type AppItem = {
  id: string;
  type: 'businessTrip' | 'leave' | 'socialInsurance';
  title: string;
  status: string;
  createdAt: string;
  detail: string;
  path: string;
};

function buildApplicationItems(
  trips: BusinessTrip[],
  leaves: LeaveApplication[],
  socialApps: SocialInsuranceApplication[],
  userId: string
): AppItem[] {
  const items: AppItem[] = [];

  for (const t of trips) {
    if (t.applicantId !== userId) continue;
    items.push({
      id: t.id,
      type: 'businessTrip',
      title: `出差申请 - ${t.destination}`,
      status: t.status,
      createdAt: t.createdAt,
      detail: `${t.departDate} ~ ${t.returnDate} | ¥${t.totalEstimated.toLocaleString()}`,
      path: `/business-trips/${t.id}`,
    });
  }

  for (const l of leaves) {
    if (l.applicantId !== userId) continue;
    items.push({
      id: l.id,
      type: 'leave',
      title: `请假申请 - ${LEAVE_TYPE_LABELS[l.type]}`,
      status: l.status,
      createdAt: l.createdAt,
      detail: `${l.startDate} ~ ${l.endDate}${l.isHalfDay ? '（半天）' : ''}`,
      path: `/leaves/${l.id}`,
    });
  }

  for (const s of socialApps) {
    if (s.applicantId !== userId) continue;
    items.push({
      id: s.id,
      type: 'socialInsurance',
      title: `社保申请 - ${s.type}`,
      status: s.status,
      createdAt: s.createdAt,
      detail: s.detail,
      path: `/social-insurance/${s.id}`,
    });
  }

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

const APP_TYPE_ICON: Record<AppItem['type'], React.ReactNode> = {
  businessTrip: <Plane className="w-4 h-4 text-blue-500" />,
  leave: <CalendarOff className="w-4 h-4 text-orange-500" />,
  socialInsurance: <Shield className="w-4 h-4 text-green-500" />,
};

const NOTIFICATION_TYPE_ICON: Record<string, React.ReactNode> = {
  approval: <FileText className="w-5 h-5 text-blue-500" />,
  announcement: <Bell className="w-5 h-5 text-orange-500" />,
  system: <Shield className="w-5 h-5 text-gray-500" />,
};

export default function Profile() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const employees = useEmployeeStore((s) => s.employees);
  const trips = useBusinessTripStore((s) => s.trips);
  const leaves = useLeaveStore((s) => s.applications);
  const calculateRemainingAnnualLeave = useLeaveStore((s) => s.calculateRemainingAnnualLeave);
  const socialApps = useSocialInsuranceStore((s) => s.applications);
  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);

  const [activeTab, setActiveTab] = useState<ProfileTab>('info');
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState<Record<string, string>>({});
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const employee = useMemo(
    () => (currentUser ? employees.find((e) => e.employeeId === currentUser.employeeId) : undefined),
    [currentUser, employees]
  );

  const myApplications = useMemo(
    () => (currentUser ? buildApplicationItems(trips, leaves, socialApps, currentUser.id) : []),
    [currentUser, trips, leaves, socialApps]
  );

  const sortedApplications = useMemo(() => {
    const sorted = [...myApplications];
    return sortOrder === 'desc'
      ? sorted
      : sorted.reverse();
  }, [myApplications, sortOrder]);

  const myNotifications = useMemo(
    () => (currentUser ? notifications.filter((n) => n.userId === currentUser.id) : []),
    [currentUser, notifications]
  );

  const unreadCount = myNotifications.filter((n) => !n.read).length;

  if (!currentUser || !employee) return null;

  const editableFields = ['phone', 'email', 'emergencyContact', 'bankAccount'];

  function startEdit() {
    const data: Record<string, string> = {};
    for (const f of editableFields) {
      data[f] = (employee as unknown as Record<string, string>)[f] || '';
    }
    setEditData(data);
    setEditMode(true);
  }

  function cancelEdit() {
    setEditMode(false);
    setEditData({});
  }

  function saveEdit() {
    setEditMode(false);
    setEditData({});
  }

  const infoFields = [
    { key: 'employeeId', label: '工号' },
    { key: 'name', label: '姓名' },
    { key: 'gender', label: '性别' },
    { key: 'department', label: '部门' },
    { key: 'position', label: '职位' },
    { key: 'education', label: '学历' },
    { key: 'hireDate', label: '入职日期' },
    { key: 'contractStart', label: '合同开始' },
    { key: 'contractEnd', label: '合同结束' },
    { key: 'phone', label: '手机号' },
    { key: 'email', label: '邮箱' },
    { key: 'emergencyContact', label: '紧急联系人' },
    { key: 'bankAccount', label: '银行账号' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex items-center gap-4 mb-6">
        {employee.avatar ? (
          <img src={employee.avatar} alt={employee.name} className="w-16 h-16 rounded-full object-cover" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
            <User className="w-8 h-8 text-blue-500" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{employee.name}</h1>
          <p className="text-sm text-gray-500">{employee.department} · {employee.position}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200 pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors',
              activeTab === tab.key ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            {tab.icon}
            {tab.label}
            {tab.key === 'notifications' && unreadCount > 0 && (
              <span className={cn(
                'ml-1 px-1.5 py-0.5 text-xs rounded-full',
                activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600'
              )}>
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">基本信息</h2>
            {!editMode ? (
              <button
                onClick={startEdit}
                className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                <Pencil className="w-4 h-4" />
                编辑
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={saveEdit}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  保存
                </button>
                <button
                  onClick={cancelEdit}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  <X className="w-4 h-4" />
                  取消
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {infoFields.map((field) => {
              const isEditable = editMode && editableFields.includes(field.key);
              const value = isEditable
                ? editData[field.key] ?? ''
                : (employee as unknown as Record<string, string>)[field.key] ?? '-';

              return (
                <div key={field.key} className="flex items-center gap-3">
                  <span className="text-sm text-gray-500 w-24 shrink-0">{field.label}</span>
                  {isEditable ? (
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => setEditData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      className="flex-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="text-sm text-gray-900">{value}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'applications' && (
        <div>
          <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 p-3">
            <p className="text-sm text-blue-800">
              年假余额：<span className="font-semibold">{currentUser ? calculateRemainingAnnualLeave(currentUser.id) : 10}</span> 天 / 共 10 天
            </p>
          </div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">我的申请</h2>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              按日期{sortOrder === 'desc' ? '↓ 最新' : '↑ 最早'}
            </button>
          </div>

          {sortedApplications.length === 0 ? (
            <EmptyState title="暂无申请记录" description="您还没有提交过任何申请" />
          ) : (
            <div className="space-y-3">
              {sortedApplications.map((item) => {
                const badge = STATUS_BADGE[item.status] ?? { label: item.status, className: 'bg-gray-50 text-gray-700' };
                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    onClick={() => navigate(item.path)}
                    className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow cursor-pointer flex items-center gap-4"
                  >
                    <div className="shrink-0">{APP_TYPE_ICON[item.type]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base font-medium text-gray-900">{item.title}</span>
                        <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', badge.className)}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">{item.detail}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm', { locale: zhCN })}
                      </p>
                    </div>
                    <FileText className="w-4 h-4 text-gray-300 shrink-0" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notifications' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">消息通知</h2>
            {unreadCount > 0 && (
              <button
                onClick={() => {
                  myNotifications.filter((n) => !n.read).forEach((n) => markAsRead(n.id));
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                <CheckCheck className="w-4 h-4" />
                全部标为已读
              </button>
            )}
          </div>

          {myNotifications.length === 0 ? (
            <EmptyState title="暂无消息通知" description="暂无新的通知消息" />
          ) : (
            <div className="space-y-3">
              {myNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    markAsRead(n.id);
                    if (n.link) navigate(n.link);
                  }}
                  className={cn(
                    'bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow cursor-pointer',
                    n.read ? 'border-gray-100' : 'border-blue-200 bg-blue-50/30'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">{NOTIFICATION_TYPE_ICON[n.type] || <Bell className="w-5 h-5 text-gray-400" />}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn('text-sm font-medium', n.read ? 'text-gray-700' : 'text-gray-900')}>
                          {n.title}
                        </span>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                        )}
                      </div>
                      <p className={cn('text-sm', n.read ? 'text-gray-400' : 'text-gray-600')}>{n.content}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {format(new Date(n.createdAt), 'yyyy-MM-dd HH:mm', { locale: zhCN })}
                      </p>
                    </div>
                    {n.link && (
                      <Eye className="w-4 h-4 text-gray-300 shrink-0 mt-1" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
