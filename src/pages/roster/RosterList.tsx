import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ChevronRight, Plus, Pencil, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import { useEmployeeStore, useAuthStore } from '@/stores';
import { DEPARTMENTS } from '@/types';
import type { Employee } from '@/types';
import EmptyState from '@/components/ui/EmptyState';

const PAGE_SIZE = 10;

const EMPTY_FORM: EmployeeForm = {
  name: '',
  department: '',
  position: '',
  hireDate: '',
  employeeId: '',
  education: '',
  phone: '',
  email: '',
  gender: '男',
};

interface EmployeeForm {
  name: string;
  department: string;
  position: string;
  hireDate: string;
  employeeId: string;
  education: string;
  phone: string;
  email: string;
  gender: string;
}

export default function RosterList() {
  const navigate = useNavigate();
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useEmployeeStore();
  const { currentUser, hasPermission } = useAuthStore();

  const [keyword, setKeyword] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EmployeeForm>(EMPTY_FORM);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const canManage = hasPermission('manage_roster');
  const isFullDetail = currentUser?.role === 'admin' || currentUser?.role === 'hr';

  const filtered = useMemo(() => {
    let result = employees;
    if (keyword) {
      const q = keyword.toLowerCase();
      result = result.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.employeeId.toLowerCase().includes(q) ||
          e.position.toLowerCase().includes(q)
      );
    }
    if (deptFilter) {
      result = result.filter((e) => e.department === deptFilter);
    }
    return result;
  }, [employees, keyword, deptFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingId(emp.id);
    setForm({
      name: emp.name,
      department: emp.department,
      position: emp.position,
      hireDate: emp.hireDate,
      employeeId: emp.employeeId,
      education: emp.education,
      phone: emp.phone,
      email: emp.email,
      gender: emp.gender,
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.name || !form.department || !form.position || !form.hireDate || !form.employeeId) return;
    if (editingId) {
      updateEmployee(editingId, { ...form });
    } else {
      addEmployee({
        id: `emp_${Date.now()}`,
        ...form,
        emergencyContact: '',
        contractStart: form.hireDate,
        contractEnd: '',
        avatar: '',
        bankAccount: '',
      });
    }
    setShowModal(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    deleteEmployee(id);
    setDeleteConfirmId(null);
  };

  const updateForm = (field: keyof EmployeeForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">员工花名册</h1>
        {canManage && (
          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            新增员工
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索姓名 / 工号 / 岗位"
            value={keyword}
            onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
          />
        </div>
        <div className="relative min-w-[160px]">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={deptFilter}
            onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm appearance-none bg-white"
          >
            <option value="">全部部门</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-blue-50 text-blue-800">
              <th className="text-left px-4 py-3 font-semibold">工号</th>
              <th className="text-left px-4 py-3 font-semibold">姓名</th>
              <th className="text-left px-4 py-3 font-semibold">部门</th>
              <th className="text-left px-4 py-3 font-semibold">岗位</th>
              <th className="text-left px-4 py-3 font-semibold">入职日期</th>
              {canManage && <th className="text-center px-4 py-3 font-semibold">操作</th>}
              <th className="text-center px-4 py-3 font-semibold w-12"></th>
            </tr>
          </thead>
          <tbody>
            {paged.map((emp, idx) => (
              <tr
                key={emp.id}
                className={`cursor-pointer transition-colors border-b border-gray-100 hover:bg-blue-50 ${idx % 2 === 1 ? 'bg-gray-50' : ''}`}
                onClick={() => navigate(`/roster/${emp.id}`)}
              >
                <td className="px-4 py-3 text-gray-600">{emp.employeeId}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{emp.name}</td>
                <td className="px-4 py-3 text-gray-600">{emp.department}</td>
                <td className="px-4 py-3 text-gray-600">{emp.position}</td>
                <td className="px-4 py-3 text-gray-600">{format(new Date(emp.hireDate), 'yyyy-MM-dd')}</td>
                {canManage && (
                  <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(emp)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="编辑"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(emp.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                )}
                <td className="px-4 py-3 text-center">
                  <ChevronRight className="w-4 h-4 text-gray-400 inline" />
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={canManage ? 7 : 6}>
                  <EmptyState title="暂无数据" description="没有找到匹配的员工记录" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
          <span>共 {filtered.length} 条记录</span>
          <div className="flex gap-1">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 rounded border border-gray-300 hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              上一页
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-1 rounded border ${p === page ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 hover:bg-blue-50'}`}
              >
                {p}
              </button>
            ))}
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded border border-gray-300 hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              下一页
            </button>
          </div>
        </div>
      )}

      {!isFullDetail && (
        <p className="text-xs text-gray-400 mt-3">* 您当前仅可查看基本员工信息，如需完整资料请联系 HR</p>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">{editingId ? '编辑员工' : '新增员工'}</h2>
              <button className="p-1 text-gray-400 hover:text-gray-600" onClick={() => setShowModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
                  <input type="text" value={form.name} onChange={(e) => updateForm('name', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="请输入姓名" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">工号</label>
                  <input type="text" value={form.employeeId} onChange={(e) => updateForm('employeeId', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="请输入工号" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">部门</label>
                  <select value={form.department} onChange={(e) => updateForm('department', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    <option value="">请选择部门</option>
                    {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">岗位</label>
                  <input type="text" value={form.position} onChange={(e) => updateForm('position', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="请输入岗位" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">入职日期</label>
                  <input type="date" value={form.hireDate} onChange={(e) => updateForm('hireDate', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">学历</label>
                  <input type="text" value={form.education} onChange={(e) => updateForm('education', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="请输入学历" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
                  <select value={form.gender} onChange={(e) => updateForm('gender', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
                  <input type="text" value={form.phone} onChange={(e) => updateForm('phone', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="请输入手机号" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                  <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="请输入邮箱" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100">
              <button className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 rounded-lg" onClick={() => setShowModal(false)}>取消</button>
              <button
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!form.name || !form.department || !form.position || !form.hireDate || !form.employeeId}
                onClick={handleSubmit}
              >
                {editingId ? '保存' : '添加'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">确认删除</h3>
            <p className="text-sm text-gray-500 mb-6">确定要删除该员工吗？此操作不可撤销。</p>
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
