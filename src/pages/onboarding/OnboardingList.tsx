import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOnboardingStore, useAuthStore } from '@/stores';
import type { OnboardingTask } from '@/types';
import { UserPlus, CheckCircle2, Clock, X, Briefcase, Building2, Calendar, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import EmptyState from '@/components/ui/EmptyState';

export default function OnboardingList() {
  const navigate = useNavigate();
  const { tasks, addTask, deleteTask } = useOnboardingStore();
  const { currentUser, hasPermission } = useAuthStore();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', department: '', position: '', startDate: '' });
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const canManage = hasPermission('manage_onboarding');
  const isHR = currentUser?.role === 'hr' || currentUser?.role === 'admin';

  const getProgress = (task: OnboardingTask) => {
    const completed = task.tasks.filter((t) => t.completed).length;
    return Math.round((completed / task.tasks.length) * 100);
  };

  const handleCreate = () => {
    if (!form.name || !form.department || !form.position || !form.startDate) return;
    addTask({
      id: `ot${Date.now()}`,
      employeeName: form.name,
      department: form.department,
      position: form.position,
      startDate: form.startDate,
      tasks: [
        { category: 'IT', description: '开通企业邮箱和OA账号', assignee: '吴刚', completed: false },
        { category: 'IT', description: '配置办公电脑', assignee: '吴刚', completed: false },
        { category: '行政', description: '发放工牌和门禁卡', assignee: '冯丽华', completed: false },
        { category: '财务', description: '开通工资银行卡', assignee: '马秀英', completed: false },
        { category: '部门', description: '部门入职培训', assignee: '部门负责人', completed: false },
      ],
      contractSigned: false,
      handbookConfirmed: false,
      materials: [],
      status: 'in_progress',
    });
    setForm({ name: '', department: '', position: '', startDate: '' });
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    deleteTask(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserPlus className="w-6 h-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">入职管理</h1>
        </div>
        {isHR && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1 px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            <UserPlus className="w-4 h-4" />
            发起入职
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tasks.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3">
            <EmptyState title="暂无入职任务" description="当前没有进行中的入职流程" />
          </div>
        )}
        {tasks.map((task) => {
          const progress = getProgress(task);
          return (
            <div
              key={task.id}
              onClick={() => navigate(`/onboarding/${task.id}`)}
              className="p-5 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold text-gray-900">{task.employeeName}</h3>
                  <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                    <Building2 className="w-3 h-3" />
                    <span>{task.department}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                    <Briefcase className="w-3 h-3" />
                    <span>{task.position}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${
                      task.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {task.status === 'completed' ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        已完成
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3" />
                      进行中
                      </>
                    )}
                  </span>
                  {canManage && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteConfirmId(task.id);
                      }}
                      className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                <Calendar className="w-3 h-3" />
                <span>入职日期：{format(new Date(task.startDate), 'yyyy年M月d日', { locale: zhCN })}</span>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500">完成进度</span>
                  <span className="text-xs font-medium text-blue-600">{progress}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      task.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md p-6 bg-white rounded-xl shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">发起入职</h2>
              </div>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">员工姓名</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="请输入员工姓名"
                />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">部门</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="请输入部门"
                />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">职位</label>
                <input
                  type="text"
                  value={form.position}
                  onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="请输入职位"
                />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">入职日期</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  取消
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!form.name || !form.department || !form.position || !form.startDate}
                  className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  确认创建
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">确认删除</h3>
            <p className="text-sm text-gray-500 mb-6">确定要删除该入职任务吗？此操作不可撤销。</p>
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
