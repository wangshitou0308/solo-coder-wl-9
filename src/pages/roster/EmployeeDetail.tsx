import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Phone, Mail, GraduationCap, AlertCircle, FileText, Landmark } from 'lucide-react';
import { format } from 'date-fns';
import { useEmployeeStore, useAuthStore } from '@/stores';

export default function EmployeeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getEmployeeById } = useEmployeeStore();
  const { currentUser } = useAuthStore();

  const employee = id ? getEmployeeById(id) : undefined;
  if (!employee) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <p className="text-gray-500">未找到该员工信息</p>
        <button onClick={() => navigate('/roster')} className="mt-2 text-blue-500 hover:underline">返回花名册</button>
      </div>
    );
  }

  const isFullDetail = currentUser?.role === 'admin' || currentUser?.role === 'hr';

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/roster')}
        className="flex items-center gap-1 text-blue-500 hover:text-blue-700 mb-6 text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> 返回花名册
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            {employee.avatar ? (
              <img src={employee.avatar} alt={employee.name} className="w-20 h-20 rounded-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-blue-400" />
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800">{employee.name}</h2>
            <p className="text-gray-500 text-sm mt-1">{employee.employeeId}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-gray-600">
              <span className="flex items-center gap-1"><User className="w-4 h-4 text-gray-400" />{employee.department} · {employee.position}</span>
              <span className="flex items-center gap-1"><Phone className="w-4 h-4 text-gray-400" />{employee.phone}</span>
              <span className="flex items-center gap-1"><Mail className="w-4 h-4 text-gray-400" />{employee.email}</span>
            </div>
          </div>
        </div>
      </div>

      {isFullDetail && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">合同与资质信息</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <GraduationCap className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-gray-400">学历</p>
                <p className="text-gray-700">{employee.education || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-gray-400">紧急联系人</p>
                <p className="text-gray-700">{employee.emergencyContact || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-gray-400">合同期限</p>
                <p className="text-gray-700">
                  {format(new Date(employee.contractStart), 'yyyy-MM-dd')} ~ {format(new Date(employee.contractEnd), 'yyyy-MM-dd')}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Landmark className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-gray-400">银行账号</p>
                <p className="text-gray-700">{employee.bankAccount || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!isFullDetail && (
        <p className="text-xs text-gray-400">* 合同与资质信息仅 HR / 管理员可查看</p>
      )}
    </div>
  );
}
