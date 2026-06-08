import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocialInsuranceStore, useAuthStore } from '@/stores';
import type { SocialInsuranceApplication } from '@/types';
import { FileText, Upload, ArrowLeft } from 'lucide-react';

const TYPE_OPTIONS: { value: SocialInsuranceApplication['type']; label: string; desc: string }[] = [
  { value: 'base_adjustment', label: '基数调整', desc: '因薪资变动等原因，申请调整社保/公积金缴费基数' },
  { value: 'fund_ratio', label: '比例变更', desc: '申请变更住房公积金缴存比例' },
  { value: 'commercial_insurance', label: '商业保险参保', desc: '申请参加公司商业保险计划（补充医疗、意外等）' },
  {
    value: 'commercial_insurance',
    label: '商业保险退保',
    desc: '申请退出公司商业保险计划',
  } as { value: SocialInsuranceApplication['type']; label: string; desc: string },
];

export default function SocialInsuranceApply() {
  const navigate = useNavigate();
  const { addApplication } = useSocialInsuranceStore();
  const { currentUser } = useAuthStore();
  const [formType, setFormType] = useState<SocialInsuranceApplication['type']>('base_adjustment');
  const [formDetail, setFormDetail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!formDetail.trim() || !currentUser) return;
    addApplication({
      id: `sia${Date.now()}`,
      applicantId: currentUser.employeeId,
      applicantName: currentUser.name,
      department: currentUser.department,
      type: formType,
      detail: formDetail.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full">
            <FileText className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">申请已提交</h2>
          <p className="mt-2 text-sm text-gray-500">您的社保申请已成功提交，请等待审核</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-6 px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">社保申请</h1>
        </div>
      </div>

      <div className="p-6 bg-white border border-gray-200 rounded-lg space-y-6">
        <div>
          <label className="block mb-3 text-sm font-medium text-gray-700">申请类型</label>
          <div className="space-y-2">
            {TYPE_OPTIONS.map((opt, idx) => (
              <label
                key={idx}
                className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                  formType === opt.value && (idx < 3 || formType === 'commercial_insurance')
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="applyType"
                  value={opt.value}
                  checked={
                    opt.value === 'commercial_insurance'
                      ? formType === 'commercial_insurance' && idx === (TYPE_OPTIONS.findIndex((o, i) => i >= 2 && o.value === 'commercial_insurance') === idx ? 2 : 3)
                      : formType === opt.value
                  }
                  onChange={() => setFormType(opt.value)}
                  className="mt-0.5 text-blue-600"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                  <p className="text-xs text-gray-500">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">详细说明</label>
          <textarea
            value={formDetail}
            onChange={(e) => setFormDetail(e.target.value)}
            placeholder="请详细描述您的申请原因和需求"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={5}
          />
        </div>

        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">支撑材料</label>
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 border border-blue-200 rounded-lg bg-blue-50 hover:bg-blue-100"
          >
            <Upload className="w-4 h-4" />
            上传文件
          </button>
          <p className="mt-1 text-xs text-gray-400">支持 PDF、JPG、PNG 格式，单个文件不超过10MB</p>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!formDetail.trim()}
            className="px-6 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            提交申请
          </button>
        </div>
      </div>
    </div>
  );
}
