import { useNavigate } from 'react-router-dom';
import { Shield, Users, User, UserCheck, DollarSign, Building2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS } from '@/types';
import { users } from '@/mock/users';
import { cn } from '@/lib/utils';

const roleIcons: Record<string, React.ElementType> = {
  admin: Shield,
  department_head: Users,
  employee: User,
  hr: UserCheck,
  finance: DollarSign,
};

const roleColors: Record<string, string> = {
  admin: 'from-blue-600 to-blue-800',
  department_head: 'from-indigo-500 to-indigo-700',
  employee: 'from-slate-500 to-slate-700',
  hr: 'from-emerald-500 to-emerald-700',
  finance: 'from-amber-500 to-amber-700',
};

export default function Login() {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = (userId: string) => {
    login(userId);
    navigate('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-900 px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">企业行政管理与员工自助服务平台</h1>
          <p className="mt-2 text-sm text-blue-200">选择角色登录系统</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {users.map((user) => {
            const Icon = roleIcons[user.role] ?? User;
            const gradient = roleColors[user.role] ?? 'from-slate-500 to-slate-700';
            return (
              <button
                key={user.id}
                onClick={() => handleLogin(user.id)}
                className={cn(
                  'group flex items-center gap-3 rounded-xl bg-white p-4 text-left shadow-lg',
                  'transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5',
                  'focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-blue-800'
                )}
              >
                <div
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white',
                    gradient
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition-colors">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {ROLE_LABELS[user.role]} · {user.department}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs text-blue-300">
          演示系统 · 点击角色卡片即可登录
        </p>
      </div>
    </div>
  );
}
