import { create } from 'zustand';
import type { MeetingRoom, Asset, Reservation } from '@/types';
import { meetingRooms, assets } from '@/mock/meetingRoom';

interface MeetingRoomState {
  rooms: MeetingRoom[];
  assets: Asset[];
  addReservation: (roomId: string, reservation: Reservation) => boolean;
  checkConflict: (roomId: string, date: string, startTime: string, endTime: string) => boolean;
  borrowAsset: (assetId: string, borrower: string) => void;
  returnAsset: (assetId: string) => void;
}

export const useMeetingRoomStore = create<MeetingRoomState>()((set, get) => ({
  rooms: meetingRooms,
  assets: assets,
  addReservation: (roomId, reservation) => {
    if (get().checkConflict(roomId, reservation.date, reservation.startTime, reservation.endTime)) {
      return false;
    }
    set((state) => ({
      rooms: state.rooms.map((room) =>
        room.id === roomId
          ? { ...room, reservations: [...room.reservations, reservation] }
          : room
      ),
    }));
    return true;
  },
  checkConflict: (roomId, date, startTime, endTime) => {
    const room = get().rooms.find((r) => r.id === roomId);
    if (!room) return false;
    return room.reservations.some(
      (r) =>
        r.date === date &&
        ((startTime >= r.startTime && startTime < r.endTime) ||
          (endTime > r.startTime && endTime <= r.endTime) ||
          (startTime <= r.startTime && endTime >= r.endTime))
    );
  },
  borrowAsset: (assetId, borrower) => {
    set((state) => ({
      assets: state.assets.map((asset) =>
        asset.id === assetId
          ? { ...asset, status: 'borrowed' as const, borrower, borrowDate: new Date().toISOString() }
          : asset
      ),
    }));
  },
  returnAsset: (assetId) => {
    set((state) => ({
      assets: state.assets.map((asset) =>
        asset.id === assetId
          ? { ...asset, status: 'available' as const, borrower: undefined, borrowDate: undefined, returnDate: new Date().toISOString() }
          : asset
      ),
    }));
  },
}));
