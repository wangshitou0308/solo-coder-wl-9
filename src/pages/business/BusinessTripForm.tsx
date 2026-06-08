import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { useBusinessTripStore, useAuthStore } from '@/stores';
import type { CostItem } from '@/types';

const TRANSPORT_OPTIONS = ['飞机', '高铁', '火车', '汽车'];
const COST_CATEGORIES = ['交通', '住宿', '餐饮', '其他'];

interface FormErrors {
  destination?: string;
  departDate?: string;
  returnDate?: string;
  transport?: string;
  reason?: string;
  costRows?: string;
}

export default function BusinessTripForm() {
  const navigate = useNavigate();
  const { addTrip } = useBusinessTripStore();
  const { currentUser } = useAuthStore();

  const [destination, setDestination] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [transport, setTransport] = useState('');
  const [reason, setReason] = useState('');
  const [costRows, setCostRows] = useState<CostItem[]>([{ category: '交通', amount: 0 }]);
  const [errors, setErrors] = useState<FormErrors>({});

  const totalEstimated = costRows.reduce((s, r) => s + (r.amount || 0), 0);

  const addCostRow = () => {
    setCostRows([...costRows, { category: '交通', amount: 0 }]);
  };

  const removeCostRow = (idx: number) => {
    setCostRows(costRows.filter((_, i) => i !== idx));
  };

  const updateCostRow = (idx: number, field: keyof CostItem, value: string | number) => {
    setCostRows(
      costRows.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!destination.trim()) e.destination = '请填写出差目的地';
    if (!departDate) e.departDate = '请选择出发日期';
    if (!returnDate) e.returnDate = '请选择返回日期';
    if (departDate && returnDate && returnDate <= departDate) e.returnDate = '返回日期须晚于出发日期';
    if (!transport) e.transport = '请选择交通方式';
    if (!reason.trim()) e.reason = '请填写出差事由';
    if (costRows.length === 0) e.costRows = '至少添加一项费用';
    if (costRows.some((r) => !r.amount || r.amount <= 0)) e.costRows = '费用金额须大于 0';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate() || !currentUser) return;
    const tripId = `trip_${Date.now()}`;
    addTrip({
      id: tripId,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      department: currentUser.department,
      destination,
      departDate,
      returnDate,
      transport,
      reason,
      estimatedCost: costRows,
      totalEstimated,
      approvalChain: [],
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    navigate('/business');
  };

  const fieldClass = (hasError?: string) =>
    `w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 ${hasError ? 'border-red-400' : 'border-gray-300'}`;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <button
        onClick={() => navigate('/business')}
        className="flex items-center gap-1 text-blue-500 hover:text-blue-700 mb-6 text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> 返回列表
      </button>

      <h1 className="text-2xl font-bold text-gray-800 mb-6">新建出差申请</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">出差目的地 <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="如：上海、深圳"
            className={fieldClass(errors.destination)}
          />
          {errors.destination && <p className="text-red-500 text-xs mt-1">{errors.destination}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">出发日期 <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={departDate}
              onChange={(e) => setDepartDate(e.target.value)}
              className={fieldClass(errors.departDate)}
            />
            {errors.departDate && <p className="text-red-500 text-xs mt-1">{errors.departDate}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">返回日期 <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className={fieldClass(errors.returnDate)}
            />
            {errors.returnDate && <p className="text-red-500 text-xs mt-1">{errors.returnDate}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">交通方式 <span className="text-red-500">*</span></label>
          <select
            value={transport}
            onChange={(e) => setTransport(e.target.value)}
            className={fieldClass(errors.transport)}
          >
            <option value="">请选择</option>
            {TRANSPORT_OPTIONS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {errors.transport && <p className="text-red-500 text-xs mt-1">{errors.transport}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">出差事由 <span className="text-red-500">*</span></label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="请简述出差目的与安排"
            className={fieldClass(errors.reason)}
          />
          {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">预估费用明细</label>
            <button
              type="button"
              onClick={addCostRow}
              className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" /> 添加费用项
            </button>
          </div>
          {errors.costRows && <p className="text-red-500 text-xs mb-2">{errors.costRows}</p>}
          <div className="space-y-2">
            {costRows.map((row, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={row.category}
                  onChange={(e) => updateCostRow(idx, 'category', e.target.value)}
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
                    onChange={(e) => updateCostRow(idx, 'amount', parseFloat(e.target.value) || 0)}
                    className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="0.00"
                  />
                </div>
                {costRows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCostRow(idx)}
                    className="p-2 text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 text-right text-sm font-medium text-gray-700">
            预估合计：<span className="text-blue-600 text-base">¥{totalEstimated.toLocaleString()}</span>
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={handleSubmit}
            className="w-full py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium text-sm"
          >
            提交申请
          </button>
        </div>
      </div>
    </div>
  );
}
