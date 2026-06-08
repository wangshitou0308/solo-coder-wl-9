import { useParams, useNavigate } from 'react-router-dom';
import { useOnboardingStore } from '@/stores';
import type { OnboardingSubTask } from '@/types';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Building2,
  Briefcase,
  Calendar,
  FileSignature,
  BookOpen,
  Upload,
  CheckCheck,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const CATEGORY_ORDER: OnboardingSubTask['category'][] = ['IT', '行政', '财务', '部门'];
const CATEGORY_ICONS: Record<OnboardingSubTask['category'], string> = {
  IT: '💻',
  行政: '🏢',
  财务: '💰',
  部门: '👥',
};

const REQUIRED_MATERIALS = ['学历证书', '银行卡', '身份证'];

export default function OnboardingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tasks, completeSubTask, signContract, confirmHandbook, addMaterial } = useOnboardingStore();

  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-lg text-gray-500">未找到该入职任务</p>
          <button
            onClick={() => navigate('/onboarding')}
            className="mt-4 px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  const completedCount = task.tasks.filter((t) => t.completed).length;
  const totalCount = task.tasks.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allSubTasksCompleted = task.tasks.every((t) => t.completed);

  const groupedTasks = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    items: task.tasks
      .map((t, idx) => ({ ...t, originalIndex: idx }))
      .filter((t) => t.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/onboarding')} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">入职详情</h1>
      </div>

      <div className="p-5 bg-white border border-gray-200 rounded-lg">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{task.employeeName}</h2>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Building2 className="w-4 h-4" />
                {task.department}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="w-4 h-4" />
                {task.position}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {format(new Date(task.startDate), 'yyyy年M月d日', { locale: zhCN })}
              </span>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-3 py-1 text-sm font-medium rounded-full ${
              task.status === 'completed'
                ? 'bg-green-100 text-green-800'
                : 'bg-blue-100 text-blue-800'
            }`}
          >
            {task.status === 'completed' ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                已完成
              </>
            ) : (
              '进行中'
            )}
          </span>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-gray-500">任务进度</span>
            <span className="text-sm font-medium text-blue-600">
              {completedCount}/{totalCount} ({progress}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                task.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">任务清单</h3>
        {groupedTasks.map((group) => (
          <div key={group.category} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <span className="text-sm font-medium text-gray-700">
                {CATEGORY_ICONS[group.category]} {group.category}
              </span>
            </div>
            <div className="divide-y divide-gray-100">
              {group.items.map((item) => (
                <div
                  key={item.originalIndex}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50"
                >
                  <button
                    onClick={() => completeSubTask(task.id, item.originalIndex)}
                    className="flex-shrink-0"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300 hover:text-blue-400" />
                    )}
                  </button>
                  <span
                    className={`flex-1 text-sm ${
                      item.completed ? 'text-gray-400 line-through' : 'text-gray-700'
                    }`}
                  >
                    {item.description}
                  </span>
                  <span className="text-xs text-gray-400">负责人：{item.assignee}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {allSubTasksCompleted && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">员工自助</h3>
          <div className="p-5 bg-white border border-gray-200 rounded-lg space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                    task.contractSigned ? 'bg-green-100' : 'bg-blue-50'
                  }`}
                >
                  <FileSignature
                    className={`w-5 h-5 ${task.contractSigned ? 'text-green-600' : 'text-blue-600'}`}
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">电子合同签署</p>
                  <p className="text-xs text-gray-500">
                    {task.contractSigned ? '已签署' : '请签署劳动合同'}
                  </p>
                </div>
              </div>
              {task.contractSigned ? (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCheck className="w-4 h-4" />
                  已完成
                </span>
              ) : (
                <button
                  onClick={() => signContract(task.id)}
                  className="px-4 py-1.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  签署合同
                </button>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                    task.handbookConfirmed ? 'bg-green-100' : 'bg-blue-50'
                  }`}
                >
                  <BookOpen
                    className={`w-5 h-5 ${task.handbookConfirmed ? 'text-green-600' : 'text-blue-600'}`}
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">员工手册确认</p>
                  <p className="text-xs text-gray-500">
                    {task.handbookConfirmed ? '已确认' : '请阅读并确认员工手册'}
                  </p>
                </div>
              </div>
              {task.handbookConfirmed ? (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCheck className="w-4 h-4" />
                  已完成
                </span>
              ) : (
                <button
                  onClick={() => confirmHandbook(task.id)}
                  className="px-4 py-1.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  确认手册
                </button>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-10 h-10 bg-blue-50 rounded-lg">
                  <Upload className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">材料上传</p>
                  <p className="text-xs text-gray-500">请上传入职所需材料</p>
                </div>
              </div>
              <div className="space-y-2">
                {REQUIRED_MATERIALS.map((mat) => {
                  const uploaded = task.materials.includes(mat);
                  return (
                    <div
                      key={mat}
                      className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        {uploaded ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <Circle className="w-4 h-4 text-gray-300" />
                        )}
                        <span className={`text-sm ${uploaded ? 'text-green-700' : 'text-gray-700'}`}>
                          {mat}
                        </span>
                      </div>
                      {uploaded ? (
                        <span className="text-xs text-green-600">已上传</span>
                      ) : (
                        <button
                          onClick={() => addMaterial(task.id, mat)}
                          className="flex items-center gap-1 px-3 py-1 text-xs text-blue-600 bg-blue-50 rounded hover:bg-blue-100"
                        >
                          <Upload className="w-3 h-3" />
                          上传
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
