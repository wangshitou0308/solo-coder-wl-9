# 企业行政管理与员工自助服务平台

## 技术栈

- **React 18** — UI 框架
- **TypeScript** — 类型安全
- **Zustand** — 状态管理（含 persist 持久化）
- **TailwindCSS** — 原子化 CSS 样式
- **Vite** — 构建工具与开发服务器
- **React Router v6** — 客户端路由
- **date-fns** — 日期处理
- **lucide-react** — 图标库

## 功能模块

| 模块 | 说明 |
|------|------|
| 角色权限 | 基于角色的细粒度权限控制 |
| 审批流程 | 多级审批链，支持通过/驳回/转发 |
| 出差管理 | 出差申请、审批、销差 |
| 请假管理 | 请假/加班申请、年假余额追踪 |
| 会议室预约 | 日历视图、时段冲突检测、预约管理 |
| 社保管理 | 社保申请、缴纳记录、缴费汇总导出 |
| 入职管理 | 入职任务跟踪、进度管理 |
| 知识库 | 分类浏览、全文搜索、文档管理 |
| 通知系统 | 站内通知、审批提醒 |
| 公告管理 | 新闻/通知/规章制度，置顶与部门推送 |
| 员工花名册 | 员工信息 CRUD、搜索筛选 |
| Toast 通知 | 全局操作反馈（成功/错误/信息） |

## 角色与权限

| 角色 | 权限 |
|------|------|
| `admin` | 全部功能，系统管理 |
| `department_head` | 部门审批、部门员工管理 |
| `employee` | 自助申请、查看个人数据 |
| `hr` | 人事管理、入职、社保、花名册 |
| `finance` | 财务审批、社保汇总查看 |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 项目结构

```
src/
├── components/
│   ├── layout/        # 布局组件（侧边栏、顶栏）
│   └── ui/            # 通用 UI 组件（EmptyState、LoadingSkeleton、Toast、StatusBadge）
├── mock/              # Mock 数据
├── pages/             # 页面组件
│   ├── announcements/ # 公告
│   ├── business/      # 出差
│   ├── knowledge/     # 知识库
│   ├── leave/         # 请假
│   ├── meeting/       # 会议室
│   ├── onboarding/    # 入职
│   ├── roster/        # 花名册
│   ├── social/        # 社保
│   └── todo/          # 待审批
├── stores/            # Zustand 状态仓库
├── types/             # TypeScript 类型定义
└── lib/               # 工具函数
```
