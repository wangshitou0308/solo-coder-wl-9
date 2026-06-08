import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { useEmployeeStore, useAuthStore } from '@/stores';
import { DEPARTMENTS } from '@/types';

const PAGE_SIZE = 10;

export default function RosterList() {
  const navigate = useNavigate();
  const { employees } = useEmployeeStore();
  const { currentUser } = useAuthStore();

  const [keyword, setKeyword] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [page, setPage] = useState(1);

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

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">员工花名册</h1>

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
                <td className="px-4 py-3 text-center">
                  <ChevronRight className="w-4 h-4 text-gray-400 inline" />
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-400">暂无数据</td>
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
    </div>
  );
}
