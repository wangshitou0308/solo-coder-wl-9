## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        "A[React SPA应用]" --> "B[React Router路由]"
        "B" --> "C[Zustand状态管理]"
        "C" --> "D[Mock数据层]"
    end
    subgraph "部署层"
        "E[Docker容器"] --> "F[Nginx镜像"]
        "F" --> "G[静态资源服务"]
        "F" --> "H[SPA路由回退"
    end
    subgraph "离线层"
        "I[Service Worker"] --> "J[Cache API缓存"]
        "I" --> "K[离线状态检测"
    end
    "A" --> "E"
    "A" --> "I"
```

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init（react-ts模板）
- 后端：无（纯前端，所有数据Mock内嵌）
- 状态管理：Zustand（轻量级全局状态，含角色权限与审批流程状态）
- 路由：React Router DOM v6
- 图标：lucide-react
- 日期处理：date-fns
- 部署：Docker + Nginx Alpine镜像
- 离线：PWA（Service Worker + manifest.json）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| /login | 角色切换登录页 |
| / | 员工首页（公告轮播、未读消息、待办、快捷入口） |
| /announcements | 企业信息公示（新闻、通知公告、规章制度） |
| /announcements/:id | 公告/新闻/制度详情 |
| /roster | 员工花名册列表 |
| /roster/:id | 个人档案详情 |
| /business-trip | 出差申请列表 |
| /business-trip/new | 新建出差申请 |
| /business-trip/:id | 出差申请详情与审批 |
| /social-insurance | 社保公积金管理 |
| /social-insurance/apply | 提交社保公积金申请 |
| /onboarding | 入职管理 |
| /onboarding/:id | 入职流程详情 |
| /leave | 请假与加班申请 |
| /leave/new | 新建请假/加班申请 |
| /leave/:id | 申请详情与审批 |
| /meeting-rooms | 会议室与资产预约 |
| /knowledge-base | 企业知识库 |
| /todo-center | 待办中心 |
| /profile | 个人中心 |

## 4. API定义

无后端API，所有数据通过Mock层提供。Mock层以Zustand Store + 工具函数方式组织：

```typescript
interface Announcement {
  id: string;
  type: 'news' | 'notice' | 'regulation';
  title: string;
  content: string;
  author: string;
  department?: string;
  isTop: boolean;
  readBy: string[];
  createdAt: string;
}

interface Employee {
  id: string;
  name: string;
  department: string;
  position: string;
  hireDate: string;
  employeeId: string;
  education: string;
  emergencyContact: string;
  contractStart: string;
  contractEnd: string;
  avatar: string;
  phone: string;
  email: string;
  bankAccount: string;
}

interface BusinessTrip {
  id: string;
  applicantId: string;
  destination: string;
  departDate: string;
  returnDate: string;
  transport: string;
  reason: string;
  estimatedCost: CostItem[];
  totalEstimated: number;
  approvalChain: ApprovalNode[];
  status: 'pending' | 'approved' | 'rejected' | 'settled';
  settlement?: SettlementReport;
  createdAt: string;
}

interface CostItem {
  category: string;
  amount: number;
}

interface ApprovalNode {
  role: string;
  userId: string;
  status: 'pending' | 'approved' | 'rejected' | 'forwarded';
  comment?: string;
  timestamp?: string;
}

interface SettlementReport {
  actualCost: CostItem[];
  totalActual: number;
  submittedAt: string;
}

interface SocialInsuranceApplication {
  id: string;
  applicantId: string;
  type: 'base_adjustment' | 'fund_ratio' | 'commercial_insurance';
  detail: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewComment?: string;
  createdAt: string;
}

interface OnboardingTask {
  id: string;
  employeeName: string;
  department: string;
  position: string;
  startDate: string;
  tasks: OnboardingSubTask[];
  contractSigned: boolean;
  handbookConfirmed: boolean;
  materials: string[];
  status: 'in_progress' | 'completed';
}

interface OnboardingSubTask {
  category: 'IT' | '行政' | '财务' | '部门';
  description: string;
  assignee: string;
  completed: boolean;
}

interface LeaveApplication {
  id: string;
  applicantId: string;
  type: 'annual' | 'personal' | 'sick' | 'marriage' | 'maternity' | 'overtime';
  startDate: string;
  endDate: string;
  isHalfDay: boolean;
  reason: string;
  attachment?: string;
  approvalChain: ApprovalNode[];
  status: 'pending' | 'approved' | 'rejected';
  remainingAnnualLeave?: number;
  createdAt: string;
}

interface MeetingRoom {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
  reservations: Reservation[];
}

interface Reservation {
  id: string;
  roomId: string;
  userId: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
}

interface Asset {
  id: string;
  name: string;
  type: string;
  status: 'available' | 'borrowed';
  borrower?: string;
  borrowDate?: string;
  returnDate?: string;
}

interface KnowledgeItem {
  id: string;
  title: string;
  category: string;
  content: string;
  type: 'document' | 'manual' | 'video';
  updatedAt: string;
}

interface User {
  id: string;
  name: string;
  role: 'admin' | 'department_head' | 'employee' | 'hr' | 'finance';
  department: string;
  avatar: string;
  employeeId: string;
}
```

## 5. 服务器架构图

无后端服务器。Docker容器仅运行Nginx提供静态文件服务。

```mermaid
flowchart LR
    "A[浏览器请求" --> "B[Nginx容器"
    "B" --> "C{静态资源?}"
    "C" -->|"是"| "D[返回JS/CSS/HTML"
    "C" -->|"否"| "E[返回index.html"
    "E" --> "F[React Router前端路由"
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "User" ||--o{ "BusinessTrip" : "applies"
    "User" ||--o{ "LeaveApplication" : "applies"
    "User" ||--o{ "SocialInsuranceApplication" : "applies"
    "User" ||--o{ "Reservation" : "creates"
    "Employee" ||--o{ "OnboardingTask" : "has"
    "MeetingRoom" ||--o{ "Reservation" : "contains"
    "KnowledgeItem" }|--| "Category" : "belongs_to"
    "Announcement" }o--o{ "Department" : "targeted_to"
```

### 6.2 Mock数据初始化

所有演示数据以TypeScript常量文件形式内嵌于 `src/mock/` 目录，包含：
- 30+员工花名册数据
- 15+公告/新闻/制度数据
- 10+出差申请（各状态）
- 8+请假/加班申请
- 5个会议室数据
- 10+知识库文档
- 5个预设用户账号（对应5种角色）
- 社保公积金历史记录
- 入职任务数据
