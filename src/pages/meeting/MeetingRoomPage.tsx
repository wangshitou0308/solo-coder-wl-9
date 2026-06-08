import { useState, useMemo } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
} from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  ChevronLeft,
  ChevronRight,
  Users,
  MapPin,
  Monitor,
  X,
  AlertCircle,
  Package,
  ArrowRightLeft,
} from 'lucide-react';
import { useMeetingRoomStore, useAuthStore } from '@/stores';
import type { MeetingRoom, Reservation } from '@/types';
import { cn } from '@/lib/utils';

const TIME_SLOTS = Array.from({ length: 11 }, (_, i) => {
  const h = i + 8;
  return `${String(h).padStart(2, '0')}:00`;
});

const RESERVATION_COLORS = [
  'bg-blue-400',
  'bg-green-400',
  'bg-purple-400',
  'bg-orange-400',
  'bg-pink-400',
];

export default function MeetingRoomPage() {
  const { rooms, assets, addReservation, cancelReservation, checkConflict, borrowAsset, returnAsset } =
    useMeetingRoomStore();
  const { currentUser } = useAuthStore();

  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id ?? '');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showModal, setShowModal] = useState(false);
  const [modalSlot, setModalSlot] = useState('');
  const [modalForm, setModalForm] = useState({ startTime: '', endTime: '', purpose: '' });
  const [modalError, setModalError] = useState('');

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const dayReservations = useMemo(() => {
    if (!selectedRoom) return [];
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    return selectedRoom.reservations.filter((r) => r.date === dateStr);
  }, [selectedRoom, selectedDate]);

  const openReservationModal = (slot: string) => {
    const nextIdx = TIME_SLOTS.indexOf(slot);
    const endSlot = nextIdx < TIME_SLOTS.length - 1 ? TIME_SLOTS[nextIdx + 1] : `${parseInt(slot) + 1}:00`;
    setModalSlot(slot);
    setModalForm({ startTime: slot, endTime: endSlot, purpose: '' });
    setModalError('');
    setShowModal(true);
  };

  const handleReserve = () => {
    if (!selectedRoom || !currentUser) return;
    if (!modalForm.purpose.trim()) {
      setModalError('请填写会议目的');
      return;
    }
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const hasConflict = checkConflict(
      selectedRoom.id,
      dateStr,
      modalForm.startTime,
      modalForm.endTime
    );
    if (hasConflict) {
      setModalError('该时段已被预约，请选择其他时间');
      return;
    }
    const reservation: Reservation = {
      id: `res${Date.now()}`,
      roomId: selectedRoom.id,
      userId: currentUser.id,
      userName: currentUser.name,
      date: dateStr,
      startTime: modalForm.startTime,
      endTime: modalForm.endTime,
      purpose: modalForm.purpose.trim(),
    };
    addReservation(selectedRoom.id, reservation);
    setShowModal(false);
  };

  const isSlotReserved = (slot: string) => {
    return dayReservations.some(
      (r) => slot >= r.startTime && slot < r.endTime
    );
  };

  const getSlotReservation = (slot: string) => {
    return dayReservations.find(
      (r) => slot >= r.startTime && slot < r.endTime
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">
          会议室与资产预约
        </h1>

        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="w-full lg:w-72 shrink-0">
            <h2 className="mb-3 text-sm font-semibold text-gray-500">
              会议室列表
            </h2>
            <div className="space-y-2">
              {rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  selected={room.id === selectedRoomId}
                  onClick={() => setSelectedRoomId(room.id)}
                />
              ))}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-4 flex items-center justify-between">
                <button
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  className="rounded-lg p-1.5 hover:bg-gray-100 transition-colors"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>
                <h3 className="text-sm font-semibold text-gray-800">
                  {format(currentMonth, 'yyyy年MM月', { locale: zhCN })}
                </h3>
                <button
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="rounded-lg p-1.5 hover:bg-gray-100 transition-colors"
                >
                  <ChevronRight className="h-5 w-5 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-px rounded-lg bg-gray-200 overflow-hidden text-center text-xs">
                {['一', '二', '三', '四', '五', '六', '日'].map((d) => (
                  <div key={d} className="bg-gray-50 py-2 font-medium text-gray-500">
                    {d}
                  </div>
                ))}
                {monthDays.map((day) => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const hasReservations = selectedRoom?.reservations.some(
                    (r) => r.date === dateStr
                  );
                  return (
                    <button
                      key={dateStr}
                      onClick={() => setSelectedDate(day)}
                      className={cn(
                        'relative bg-white py-2 text-sm transition-colors',
                        !isSameMonth(day, currentMonth) && 'text-gray-300',
                        isSameMonth(day, currentMonth) && 'text-gray-700',
                        isToday(day) && 'font-bold text-blue-600',
                        isSameDay(day, selectedDate) && 'bg-blue-50',
                        'hover:bg-blue-50'
                      )}
                    >
                      {format(day, 'd')}
                      {hasReservations && (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-blue-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <h4 className="mb-3 text-sm font-medium text-gray-700">
                  {format(selectedDate, 'MM月dd日', { locale: zhCN })} 时段安排
                  {selectedRoom && (
                    <span className="text-gray-400"> — {selectedRoom.name}</span>
                  )}
                </h4>
                <div className="space-y-1">
                  {TIME_SLOTS.map((slot) => {
                    const reservation = getSlotReservation(slot);
                    const reserved = isSlotReserved(slot);
                    const colorIdx = reservation
                      ? dayReservations.indexOf(reservation) % RESERVATION_COLORS.length
                      : 0;
                    return (
                      <div
                        key={slot}
                        className={cn(
                          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                          reserved
                            ? 'bg-gray-50'
                            : 'cursor-pointer hover:bg-blue-50'
                        )}
                        onClick={() => !reserved && openReservationModal(slot)}
                      >
                        <span className="w-12 text-gray-400 font-mono text-xs">
                          {slot}
                        </span>
                        {reserved && reservation ? (
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span
                              className={cn(
                                'h-2 w-2 rounded-full shrink-0',
                                RESERVATION_COLORS[colorIdx]
                              )}
                            />
                            <span className="truncate text-gray-700">
                              {reservation.purpose}
                            </span>
                            <span className="ml-auto text-xs text-gray-400 shrink-0">
                              {reservation.startTime}-{reservation.endTime} {reservation.userName}
                            </span>
                            {currentUser && reservation.userId === currentUser.id && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cancelReservation(selectedRoom!.id, reservation.id);
                                }}
                                className="shrink-0 text-xs text-red-500 hover:text-red-700 ml-1"
                              >
                                取消预约
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-300">空闲 — 点击预约</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">
            资产管理
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-gray-500">名称</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">类型</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">状态</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">借用人</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-gray-800">
                      <Package className="inline h-4 w-4 mr-1.5 text-gray-400" />
                      {asset.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{asset.type}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-md px-2 py-0.5 text-xs font-medium',
                          asset.status === 'available'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        )}
                      >
                        {asset.status === 'available' ? '可用' : '借出'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {asset.borrower ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {asset.status === 'available' ? (
                        <button
                          onClick={() =>
                            currentUser && borrowAsset(asset.id, currentUser.name)
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-100 transition-colors"
                        >
                          借用
                        </button>
                      ) : (
                        (() => {
                          const isBorrower = currentUser && asset.borrower === currentUser.name;
                          const isAdmin = currentUser?.role === 'admin';
                          return isBorrower || isAdmin ? (
                            <button
                              onClick={() => returnAsset(asset.id)}
                              className="inline-flex items-center gap-1 rounded-md bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                              <ArrowRightLeft className="h-3 w-3" />
                              归还
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          );
                        })()
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && selectedRoom && (
        <ReservationModal
          roomName={selectedRoom.name}
          date={format(selectedDate, 'yyyy-MM-dd')}
          form={modalForm}
          setForm={setModalForm}
          error={modalError}
          onConfirm={handleReserve}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

function RoomCard({
  room,
  selected,
  onClick,
}: {
  room: MeetingRoom;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full rounded-xl border-2 p-3 text-left transition-all',
        selected
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 bg-white hover:border-gray-300'
      )}
    >
      <p className="font-semibold text-gray-800">{room.name}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <span className="inline-flex items-center gap-0.5">
          <Users className="h-3 w-3" /> {room.capacity}人
        </span>
        <span className="inline-flex items-center gap-0.5">
          <MapPin className="h-3 w-3" /> {room.location}
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {room.equipment.slice(0, 3).map((eq) => (
          <span
            key={eq}
            className="inline-flex items-center gap-0.5 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600"
          >
            <Monitor className="h-2.5 w-2.5" />{eq}
          </span>
        ))}
        {room.equipment.length > 3 && (
          <span className="text-[10px] text-gray-400">
            +{room.equipment.length - 3}
          </span>
        )}
      </div>
    </button>
  );
}

function ReservationModal({
  roomName,
  date,
  form,
  setForm,
  error,
  onConfirm,
  onClose,
}: {
  roomName: string;
  date: string;
  form: { startTime: string; endTime: string; purpose: string };
  setForm: (f: { startTime: string; endTime: string; purpose: string }) => void;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">预约会议室</h3>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-gray-100">
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-gray-500">会议室</label>
            <p className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
              {roomName}
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">日期</label>
            <p className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
              {date}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">开始时间</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">结束时间</label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">会议目的</label>
            <input
              type="text"
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="请输入会议目的..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          {error && (
            <p className="flex items-center gap-1 text-sm text-red-500">
              <AlertCircle className="h-4 w-4" />
              {error}
            </p>
          )}
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            确认预约
          </button>
        </div>
      </div>
    </div>
  );
}
