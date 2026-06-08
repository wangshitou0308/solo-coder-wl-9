import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Plane, Calendar, DollarSign, CheckCircle2,
  XCircle, Share2, Clock, User as UserIcon, Plus, Trash2, AlertTriangle,
} from 'lucide-react';
import { format } from 'date-fns';
import { useBusinessTripStore, useAuthStore } from '@/stores';
import type { CostItem, ApprovalNode } from '@/types';

const STATUS_LABELS: Record<string, string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已驳回',
  settled: '已销差',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  settled: 'bg-blue-100 text-blue-700',
};

const NODE_STATUS_ICONS: Record<ApprovalNode['status'], typeof CheckCircle2> = {
  pending: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
  forwarded: Share2,
};

const NODE_STATUS_COLORS: Record<ApprovalNode['status'], string> = {
  pending: 'text-yellow-500',
  approved: 'text-green-500',
  rejected: 'text-red-500',
  forwarded: 'text-purple-500',
};

const COST_CATEGORIES = ['交通', '住宿', '餐饮', '其他'];

export default function BusinessTripDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { trips, approveTrip, rejectTrip, forwardTrip, submitSettlement } = useBusinessTripStore();
  const { currentUser } = useAuthStore();

  const trip = trips.find((t) => t.id === id);

  const [comment, setComment] = useState('');
  const [settlementRows, setSettlementRows] = useState<CostItem[]>([{ category: '交通', amount: 0 }]);

  if (!trip) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <p className="text-gray-500">未找到该出差申请</p>
        <button onClick={() => navigate('/business')} className="mt-2 text-blue-500 hover:underline">返回列表</button>
      </div>
    );
  }

  const isApprover = trip.approvalChain.some(
    (n) => n.userId === currentUser?.id && n.status === 'pending'
  );

  const isApplicant = trip.applicantId === currentUser?.id;
  const canSettle = trip.status === 'approved' && isApplicant;
  const isSettled = trip.status === 'settled';

  const handleApprove = () => { approveTrip(trip.id, comment); setComment(''); };
  const handleReject = () => { rejectTrip(trip.id, comment); setComment(''); };
  const handleForward = () => { forwardTrip(trip.id, comment); setComment(''); };

  const addSettlementRow = () => setSettlementRows([...settlementRows, { category: '交通', amount: 0 }]);
  const removeSettlementRow = (idx: number) => setSettlementRows(settlementRows.filter((_, i) => i !== idx));
  const updateSettlementRow = (idx: number, field: keyof CostItem, value: string | number) => {
    setSettlementRows(settlementRows.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  };

  const totalActual = settlementRows.reduce((s, r) => s + (r.amount || 0), 0);

  const handleSettlement = () => {
    submitSettlement(trip.id, {
      actualCost: settlementRows,
      totalActual,
      submittedAt: new Date().toISOString(),
    });
  };

  const mergeComparison = () => {
    const map = new Map<string, { estimated: number; actual: number }>();
    trip.estimatedCost.forEach((c) => {
      const existing = map.get(c.category) || { estimated: 0, actual: 0 };
      existing.estimated += c.amount;
      map.set(c.category, existing);
    });
    if (trip.settlement) {
      trip.settlement.actualCost.forEach((c) => {
        const existing = map.get(c.category) || { estimated: 0, actual: 0 };
        existing.actual += c.amount;
        map.set(c.category, existing);
      });
    }
    return Array.from(map.entries()).map(([category, { estimated, actual }]) => ({
      category,
      estimated,
      actual,
      diff: actual - estimated,
    }));
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/business')}
        className="flex items-center gap-1 text-blue-500 hover:text-blue-700 mb-6 text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> 返回列表
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">出差申请详情</h2>
          <span className={`px-2.5 py-1 rounded text-xs font-medium ${STATUS_COLORS[trip.status]}`}>
            {STATUS_LABELS[trip.status]}
          </span>
          {isSettled && trip.settlement && trip.settlement.totalActual > trip.totalEstimated && (
            <span className="px-2.5 py-1 rounded text-xs font-medium bg-red-100 text-red-700 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />超预算
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600">
          <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" />目的地：{trip.destination}</span>
          <span className="flex items-center gap-2"><Plane className="w-4 h-4 text-gray-400" />交通方式：{trip.transport}</span>
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            出差日期：{format(new Date(trip.departDate), 'yyyy-MM-dd')} ~ {format(new Date(trip.returnDate), 'yyyy-MM-dd')}
          </span>
          <span className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-gray-400" />预估费用：¥{trip.totalEstimated.toLocaleString()}</span>
        </div>
        <div className="mt-3 text-sm text-gray-600">
          <span className="flex items-center gap-2"><UserIcon className="w-4 h-4 text-gray-400" />申请人：{trip.applicantName} · {trip.department}</span>
        </div>
        <div className="mt-3">
          <p className="text-sm text-gray-500 mb-1">出差事由</p>
          <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{trip.reason}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h3 className="text-base font-semibold text-gray-800 mb-4">审批流程</h3>
        <div className="space-y-0">
          {trip.approvalChain.map((node, idx) => {
            const Icon = NODE_STATUS_ICONS[node.status];
            return (
              <div key={idx} className="flex items-start gap-3 relative">
                {idx < trip.approvalChain.length - 1 && (
                  <div className="absolute left-[11px] top-7 bottom-0 w-px bg-gray-200" />
                )}
                <div className={`mt-0.5 ${NODE_STATUS_COLORS[node.status]}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="pb-5">
                  <p className="text-sm font-medium text-gray-800">
                    {node.role}：{node.userName}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {node.status === 'pending' ? '等待审批' : `${STATUS_LABELS[node.status] || node.status}${node.timestamp ? ' · ' + format(new Date(node.timestamp), 'yyyy-MM-dd HH:mm') : ''}`}
                  </p>
                  {node.comment && (
                    <p className="text-xs text-gray-500 mt-1 bg-gray-50 rounded px-2 py-1">"{node.comment}"</p>
                  )}
                </div>
              </div>
            );
          })}
          {trip.approvalChain.length === 0 && (
            <p className="text-sm text-gray-400">暂无审批流程</p>
          )}
        </div>
      </div>

      {isApprover && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-4">审批操作</h3>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="请输入审批意见（可选）"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 mb-4"
          />
          <div className="flex gap-3">
            <button
              onClick={handleApprove}
              className="flex items-center gap-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
            >
              <CheckCircle2 className="w-4 h-4" /> 通过
            </button>
            <button
              onClick={handleReject}
              className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
            >
              <XCircle className="w-4 h-4" /> 驳回
            </button>
            <button
              onClick={handleForward}
              className="flex items-center gap-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 text-sm"
            >
              <Share2 className="w-4 h-4" /> 转发
            </button>
          </div>
        </div>
      )}

      {canSettle && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-4">提交销差报告</h3>
          <div className="space-y-2 mb-3">
            {settlementRows.map((row, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={row.category}
                  onChange={(e) => updateSettlementRow(idx, 'category', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-28"
                >
                  {COST_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">¥</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={row.amount || ''}
                    onChange={(e) => updateSettlementRow(idx, 'amount', parseFloat(e.target.value) || 0)}
                    className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="0.00"
                  />
                </div>
                {settlementRows.length > 1 && (
                  <button onClick={() => removeSettlementRow(idx)} className="p-2 text-red-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={addSettlementRow}
            className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 mb-3"
          >
            <Plus className="w-3.5 h-3.5" /> 添加费用项
          </button>
          <div className="text-right text-sm font-medium text-gray-700 mb-4">
            实际合计：<span className="text-blue-600 text-base">¥{totalActual.toLocaleString()}</span>
          </div>
          <button
            onClick={handleSettlement}
            className="w-full py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium text-sm"
          >
            提交销差
          </button>
        </div>
      )}

      {isSettled && trip.settlement && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-4">费用对比</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-blue-50 text-blue-800">
                <th className="text-left px-4 py-2 font-semibold">类别</th>
                <th className="text-right px-4 py-2 font-semibold">预估 (¥)</th>
                <th className="text-right px-4 py-2 font-semibold">实际 (¥)</th>
                <th className="text-right px-4 py-2 font-semibold">差额 (¥)</th>
              </tr>
            </thead>
            <tbody>
              {mergeComparison().map((row) => (
                <tr key={row.category} className="border-b border-gray-100">
                  <td className="px-4 py-2 text-gray-700">{row.category}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.estimated.toLocaleString()}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.actual.toLocaleString()}</td>
                  <td className={`px-4 py-2 text-right font-medium ${row.diff > 0 ? 'text-red-500' : row.diff < 0 ? 'text-green-500' : 'text-gray-500'}`}>
                    {row.diff > 0 ? '+' : ''}{row.diff.toLocaleString()}
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-50 font-semibold">
                <td className="px-4 py-2 text-gray-800">合计</td>
                <td className="px-4 py-2 text-right text-gray-800">{trip.totalEstimated.toLocaleString()}</td>
                <td className="px-4 py-2 text-right text-gray-800">{trip.settlement.totalActual.toLocaleString()}</td>
                <td className={`px-4 py-2 text-right ${trip.settlement.totalActual - trip.totalEstimated > 0 ? 'text-red-500' : 'text-green-500'}`}>
                  {trip.settlement.totalActual - trip.totalEstimated > 0 ? '+' : ''}{(trip.settlement.totalActual - trip.totalEstimated).toLocaleString()}
                </td>
              </tr>
              {trip.settlement.totalActual > trip.totalEstimated && (
                <tr className="bg-red-50">
                  <td className="px-4 py-2 text-red-700 font-semibold" colSpan={4}>
                    <span className="flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4" />
                      超预算 ¥{(trip.settlement.totalActual - trip.totalEstimated).toLocaleString()}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="text-xs text-gray-400 mt-2">销差提交时间：{format(new Date(trip.settlement.submittedAt), 'yyyy-MM-dd HH:mm')}</p>
        </div>
      )}
    </div>
  );
}
