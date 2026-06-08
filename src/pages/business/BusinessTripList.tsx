import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Plane, MapPin, Calendar, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { useBusinessTripStore, useAuthStore } from '@/stores';
import type { BusinessTrip } from '@/types';
import EmptyState from '@/components/ui/EmptyState';

const STATUS_LABELS: Record<BusinessTrip['status'], string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已驳回',
  settled: '已销差',
};

const STATUS_COLORS: Record<BusinessTrip['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  settled: 'bg-blue-100 text-blue-700',
};

type TabKey = 'mine' | 'approval';
type StatusFilter = 'all' | BusinessTrip['status'];

export default function BusinessTripList() {
  const navigate = useNavigate();
  const { trips } = useBusinessTripStore();
  const { currentUser } = useAuthStore();

  const [tab, setTab] = useState<TabKey>('mine');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const myTrips = useMemo(
    () => trips.filter((t) => t.applicantId === currentUser?.id),
    [trips, currentUser]
  );

  const approvalTrips = useMemo(
    () =>
      trips.filter((t) =>
        t.approvalChain.some(
          (n) => n.userId === currentUser?.id && n.status === 'pending'
        )
      ),
    [trips, currentUser]
  );

  const source = tab === 'mine' ? myTrips : approvalTrips;

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return source;
    return source.filter((t) => t.status === statusFilter);
  }, [source, statusFilter]);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">出差申请</h1>
        <button
          onClick={() => navigate('/business/new')}
          className="flex items-center gap-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
        >
          <Plus className="w-4 h-4" /> 新建出差申请
        </button>
      </div>

      <div className="flex border-b border-gray-200 mb-4">
        <button
          onClick={() => { setTab('mine'); setStatusFilter('all'); }}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === 'mine' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          我的申请
        </button>
        <button
          onClick={() => { setTab('approval'); setStatusFilter('all'); }}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === 'approval' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          待我审批
        </button>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {(['all', 'pending', 'approved', 'rejected', 'settled'] as StatusFilter[]).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${statusFilter === s ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {s === 'all' ? '全部' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((trip) => (
          <div
            key={trip.id}
            onClick={() => navigate(`/business/${trip.id}`)}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 cursor-pointer hover:shadow-md hover:border-blue-200 transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400" />
                <span className="font-semibold text-gray-800">{trip.destination}</span>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[trip.status]}`}>
                {STATUS_LABELS[trip.status]}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {format(new Date(trip.departDate), 'MM/dd')} ~ {format(new Date(trip.returnDate), 'MM/dd')}
              </span>
              <span className="flex items-center gap-1">
                <Plane className="w-3.5 h-3.5" />
                {trip.transport}
              </span>
              <span className="flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" />
                预估 ¥{trip.totalEstimated.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-2">{trip.applicantName} · {trip.department}</p>
          </div>
        ))}
        {filtered.length === 0 && (
          <EmptyState
            title="暂无出差记录"
            description="您还没有提交过出差申请"
          />
        )}
      </div>
    </div>
  );
}
