import { useState } from 'react';
import { useSocialInsuranceStore, useAuthStore } from '@/stores';
import type { SocialInsuranceApplication } from '@/types';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  Shield,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  FileText,
  X,
} from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';

const TYPE_LABELS: Record<SocialInsuranceApplication['type'], string> = {
  base_adjustment: '基数调整',
  fund_ratio: '比例变更',
  commercial_insurance: '商业保险参保',
};

const STATUS_CONFIG = {
  pending: { label: '待审核', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  approved: { label: '已通过', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  rejected: { label: '已驳回', color: 'bg-red-100 text-red-800', icon: XCircle },
} as const;

type TabKey = 'my' | 'pending' | 'records' | 'summary';

export default function SocialInsurance() {
  const { applications, records, addApplication, reviewApplication } = useSocialInsuranceStore();
  const { currentUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabKey>('my');
  const [showModal, setShowModal] = useState(false);
  const [formType, setFormType] = useState<SocialInsuranceApplication['type']>('base_adjustment');
  const [formDetail, setFormDetail] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const isHR = currentUser?.role === 'hr' || currentUser?.role === 'admin';
  const isFinance = currentUser?.role === 'finance';
  const showPending = isHR;
  const showSummary = isHR || isFinance;

  const myApps = applications.filter((a) => a.applicantId === currentUser?.employeeId);
  const pendingApps = applications.filter((a) => a.status === 'pending');
  const personalRecords = records.filter((r) => r.employeeId === currentUser?.employeeId);

  const tabs: { key: TabKey; label: string; visible: boolean }[] = [
    { key: 'my', label: '我的申请', visible: true },
    { key: 'pending', label: '待审核', visible: showPending },
    { key: 'records', label: '缴纳记录', visible: true },
    { key: 'summary', label: '缴费汇总', visible: showSummary },
  ];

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
    setFormType('base_adjustment');
    setFormDetail('');
    setShowModal(false);
  };

  const handleReview = (id: string, status: 'approved' | 'rejected') => {
    reviewApplication(id, status, reviewComment || undefined);
    setReviewingId(null);
    setReviewComment('');
  };

  const handleExportCSV = () => {
    const header = '月份,社保基数,个人社保,公司社保,公积金基数,个人公积金,公司公积金\n';
    const rows = records
      .map(
        (r) =>
          `${r.month},${r.socialBase},${r.personalSocial},${r.companySocial},${r.fundBase},${r.personalFund},${r.companyFund}`
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `社保缴费汇总_${format(new Date(), 'yyyyMMdd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const summaryMap = new Map<string, { socialBase: number; personalSocial: number; companySocial: number; fundBase: number; personalFund: number; companyFund: number }>();
  for (const r of records) {
    const existing = summaryMap.get(r.month);
    if (existing) {
      existing.socialBase += r.socialBase;
      existing.personalSocial += r.personalSocial;
      existing.companySocial += r.companySocial;
      existing.fundBase += r.fundBase;
      existing.personalFund += r.personalFund;
      existing.companyFund += r.companyFund;
    } else {
      summaryMap.set(r.month, { ...r });
    }
  }
  const summaryRows = Array.from(summaryMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, data]) => ({ month, ...data }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">社保管理</h1>
        </div>
        {activeTab === 'my' && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1 px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            新建申请
          </button>
        )}
        {activeTab === 'summary' && (
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1 px-4 py-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
          >
            <Download className="w-4 h-4" />
            导出CSV
          </button>
        )}
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        {tabs
          .filter((t) => t.visible)
          .map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {tab.key === 'pending' && pendingApps.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                  {pendingApps.length}
                </span>
              )}
            </button>
          ))}
      </div>

      {activeTab === 'my' && (
        <div className="space-y-3">
          {myApps.length === 0 ? (
            <EmptyState title="暂无申请记录" description="您还没有提交过社保申请" />
          ) : (
            myApps.map((app) => {
              const sc = STATUS_CONFIG[app.status];
              const StatusIcon = sc.icon;
              return (
                <div key={app.id} className="p-4 bg-white border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="inline-block px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 rounded">
                        {TYPE_LABELS[app.type]}
                      </span>
                      <p className="mt-2 text-sm text-gray-700">{app.detail}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${sc.color}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {sc.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                    <span>{format(new Date(app.createdAt), 'yyyy-MM-dd HH:mm', { locale: zhCN })}</span>
                    {app.reviewComment && <span>审核意见：{app.reviewComment}</span>}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'pending' && (
        <div className="space-y-3">
          {pendingApps.length === 0 ? (
            <EmptyState title="暂无待审核申请" description="所有社保申请都已处理" />
          ) : (
            pendingApps.map((app) => (
              <div key={app.id} className="p-4 bg-white border border-gray-200 rounded-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 rounded">
                      {TYPE_LABELS[app.type]}
                    </span>
                    <p className="mt-1 text-sm font-medium text-gray-900">{app.applicantName}</p>
                    <p className="text-xs text-gray-500">{app.department}</p>
                    <p className="mt-2 text-sm text-gray-700">{app.detail}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {format(new Date(app.createdAt), 'yyyy-MM-dd HH:mm', { locale: zhCN })}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                    <Clock className="w-3 h-3" />
                    待审核
                  </span>
                </div>
                {reviewingId === app.id ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="审核意见（可选）"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReview(app.id, 'approved')}
                        className="px-3 py-1.5 text-sm text-white bg-green-600 rounded hover:bg-green-700"
                      >
                        通过
                      </button>
                      <button
                        onClick={() => handleReview(app.id, 'rejected')}
                        className="px-3 py-1.5 text-sm text-white bg-red-500 rounded hover:bg-red-600"
                      >
                        驳回
                      </button>
                      <button
                        onClick={() => {
                          setReviewingId(null);
                          setReviewComment('');
                        }}
                        className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 rounded hover:bg-gray-200"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setReviewingId(app.id)}
                    className="mt-3 px-3 py-1.5 text-sm text-blue-600 bg-blue-50 rounded hover:bg-blue-100"
                  >
                    审核
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'records' && (
        <div className="overflow-x-auto bg-white border border-gray-200 rounded-lg">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">月份</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">社保基数</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">个人社保</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">公司社保</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">公积金基数</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">个人公积金</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">公司公积金</th>
              </tr>
            </thead>
            <tbody>
              {personalRecords.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState title="暂无缴纳记录" description="暂未查询到社保缴纳记录" />
                  </td>
                </tr>
              ) : (
                personalRecords.map((r) => (
                  <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">{r.month}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{r.socialBase.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{r.personalSocial.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{r.companySocial.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{r.fundBase.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{r.personalFund.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{r.companyFund.toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'summary' && (
        <div className="overflow-x-auto bg-white border border-gray-200 rounded-lg">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">月份</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">社保基数合计</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">个人社保合计</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">公司社保合计</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">公积金基数合计</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">个人公积金合计</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">公司公积金合计</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">总合计</th>
              </tr>
            </thead>
            <tbody>
              {summaryRows.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState title="暂无汇总数据" description="暂未查询到缴费汇总数据" />
                  </td>
                </tr>
              ) : (
                summaryRows.map((row) => {
                  const total = row.personalSocial + row.companySocial + row.personalFund + row.companyFund;
                  return (
                    <tr key={row.month} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{row.month}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{row.socialBase.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{row.personalSocial.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{row.companySocial.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{row.fundBase.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{row.personalFund.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{row.companyFund.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-medium text-blue-700">{total.toLocaleString()}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md p-6 bg-white rounded-xl shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">新建社保申请</h2>
              </div>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">申请类型</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as SocialInsuranceApplication['type'])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="base_adjustment">基数调整</option>
                  <option value="fund_ratio">比例变更</option>
                  <option value="commercial_insurance">商业保险参保</option>
                </select>
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">详细说明</label>
                <textarea
                  value={formDetail}
                  onChange={(e) => setFormDetail(e.target.value)}
                  placeholder="请输入申请详细说明"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={4}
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
                  onClick={handleSubmit}
                  disabled={!formDetail.trim()}
                  className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  提交申请
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
