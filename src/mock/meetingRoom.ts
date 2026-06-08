import type { MeetingRoom, Asset } from '@/types';

export const meetingRooms: MeetingRoom[] = [
  {
    id: 'mr001',
    name: '朝阳厅',
    capacity: 20,
    equipment: ['投影仪', '白板', '视频会议系统', '麦克风'],
    location: '3楼东区',
    reservations: [
      {
        id: 'res001',
        roomId: 'mr001',
        userId: 'e001',
        userName: '张伟',
        date: '2026-06-10',
        startTime: '09:00',
        endTime: '11:00',
        purpose: '技术部周例会',
      },
      {
        id: 'res002',
        roomId: 'mr001',
        userId: 'e010',
        userName: '郑丽',
        date: '2026-06-10',
        startTime: '14:00',
        endTime: '16:00',
        purpose: '市场部月度复盘会',
      },
    ],
  },
  {
    id: 'mr002',
    name: '星辰厅',
    capacity: 10,
    equipment: ['投影仪', '白板', '电话会议系统'],
    location: '3楼西区',
    reservations: [
      {
        id: 'res003',
        roomId: 'mr002',
        userId: 'e002',
        userName: '李明',
        date: '2026-06-11',
        startTime: '10:00',
        endTime: '12:00',
        purpose: '产品需求评审会',
      },
    ],
  },
  {
    id: 'mr003',
    name: '云端厅',
    capacity: 6,
    equipment: ['电视屏幕', '白板'],
    location: '4楼南区',
    reservations: [],
  },
  {
    id: 'mr004',
    name: '创新厅',
    capacity: 30,
    equipment: ['投影仪', '音响系统', '视频会议系统', '麦克风', '直播设备'],
    location: '5楼',
    reservations: [
      {
        id: 'res004',
        roomId: 'mr004',
        userId: 'e004',
        userName: '陈静',
        date: '2026-06-12',
        startTime: '09:00',
        endTime: '12:00',
        purpose: '全员季度大会',
      },
    ],
  },
  {
    id: 'mr005',
    name: '静思厅',
    capacity: 4,
    equipment: ['电视屏幕'],
    location: '2楼北区',
    reservations: [],
  },
];

export const assets: Asset[] = [
  {
    id: 'asset001',
    name: '便携投影仪A',
    type: '投影仪',
    status: 'available',
  },
  {
    id: 'asset002',
    name: '便携投影仪B',
    type: '投影仪',
    status: 'borrowed',
    borrower: '黄强',
    borrowDate: '2026-06-08T10:00:00Z',
  },
  {
    id: 'asset003',
    name: '笔记本电脑1号',
    type: '电脑',
    status: 'available',
  },
  {
    id: 'asset004',
    name: '翻页笔',
    type: '配件',
    status: 'available',
  },
  {
    id: 'asset005',
    name: '直播摄像头',
    type: '摄像头',
    status: 'borrowed',
    borrower: '林小红',
    borrowDate: '2026-06-07T14:00:00Z',
  },
];
