## 1. 架构设计

```mermaid
flowchart LR
    A["浏览器客户端"] --> B["React SPA 应用层"]
    B --> C["路由层 (React Router)"]
    B --> D["状态管理层 (Zustand)"]
    B --> E["UI 组件层"]
    E --> F["页面组件"]
    E --> G["通用组件"]
    E --> H["数据可视化 (Chart.js)"]
    D --> I["Mock 数据层"]
    I --> J["本地数据模拟"]
    style A fill:#0F2B4A,color:white
    style B fill:#1E3A5F,color:white
    style C fill:#2563EB,color:white
    style D fill:#F59E0B,color:white
    style H fill:#0EA5E9,color:white
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript + Vite@5
- **路由管理**: react-router-dom@6
- **状态管理**: zustand@4
- **样式方案**: tailwindcss@3
- **UI 组件**: lucide-react（图标）
- **图表可视化**: chart.js + react-chartjs-2
- **后端服务**: 无后端，纯前端 Mock 数据
- **数据存储**: 浏览器 localStorage + 内存状态

## 3. 路由定义

| 路由路径 | 页面名称 | 权限角色 |
|----------|----------|----------|
| `/` | 案件列表页 | 所有角色 |
| `/report` | 新建报案页 | 客服、货主 |
| `/report/:id` | 报案详情页 | 所有角色 |
| `/evidence/:id` | 证据中心页 | 所有角色 |
| `/liability/:id` | 责任判定页 | 保险专员、客服 |
| `/cost/:id` | 费用核算页 | 保险专员、货主 |
| `/communication/:id` | 沟通记录页 | 所有角色 |
| `/statistics` | 结案统计页 | 保险专员、管理 |

## 4. 数据模型

### 4.1 数据实体关系

```mermaid
erDiagram
    CASE ||--o{ EVIDENCE : "包含"
    CASE ||--o{ COMMUNICATION : "包含"
    CASE ||--|| LIABILITY : "一对一"
    CASE ||--|| COST : "一对一"
    CASE }o--|| USER : "分派给"
    CASE {
        string id "案件编号"
        string caseNo "案件编号显示"
        string status "案件状态"
        string reporterName "报案人"
        string reporterPhone "联系电话"
        string reportTime "报案时间"
        string vesselName "船名"
        string voyageNo "航次号"
        string loadPort "装货港"
        string dischargePort "卸货港"
        string blNo "提单号"
        string containerNo "箱号"
        string sealNo "铅封号"
        string cargoDesc "货物描述"
        string damageType "损坏类型"
        string deadline "处理时限"
        string surveyor "查勘人"
        string createAt "创建时间"
    }
    EVIDENCE {
        string id "证据ID"
        string caseId "关联案件ID"
        string type "类型：photo/document"
        string name "文件名称"
        string url "文件路径"
        int size "文件大小"
        string uploadTime "上传时间"
        string uploader "上传人"
    }
    LIABILITY {
        string id "ID"
        string caseId "关联案件ID"
        string surveyorId "查勘人ID"
        string surveyOpinion "查勘意见"
        string liableParty "责任方"
        string liabilityRatio "责任比例"
        string damageReason "损坏原因"
        string suggestion "赔付建议"
        string confirmTime "确认时间"
    }
    COST {
        string id "ID"
        string caseId "关联案件ID"
        number cargoLoss "货物损失"
        number salvageCost "施救费用"
        number surveyCost "检验费用"
        number deductible "免赔额"
        number totalAmount "赔付总额"
        string negotiationResult "协商结果"
        string status "核算状态"
    }
    COMMUNICATION {
        string id "消息ID"
        string caseId "关联案件ID"
        string sender "发送人"
        string role "角色"
        string content "消息内容"
        string time "发送时间"
        string attachment "附件"
    }
    USER {
        string id "用户ID"
        string name "姓名"
        string role "角色"
        string phone "电话"
    }
```

### 4.2 案件状态枚举

- `pending` - 待处理
- `surveying` - 查勘中
- `judging` - 责任判定中
- `negotiating` - 协商中
- `settled` - 已结案
- `closed` - 已关闭

### 4.3 损坏类型枚举

- `damage` - 破损
- `shortage` - 短少
- `wet` - 湿损
- `contamination` - 污染
- `other` - 其他

## 5. 项目结构

```
src/
├── components/          # 通用组件
│   ├── Layout.tsx       # 布局组件（侧边栏+顶栏）
│   ├── CaseCard.tsx     # 案件卡片
│   ├── StatusBadge.tsx  # 状态标签
│   ├── FileUpload.tsx   # 文件上传组件
│   ├── Timeline.tsx     # 时间线组件
│   ├── EmptyState.tsx   # 空状态组件
│   └── Modal.tsx        # 弹窗组件
├── pages/               # 页面组件
│   ├── CaseList.tsx     # 案件列表页
│   ├── ReportForm.tsx   # 报案表单页
│   ├── Evidence.tsx     # 证据中心页
│   ├── Liability.tsx    # 责任判定页
│   ├── CostAccount.tsx  # 费用核算页
│   ├── Communication.tsx# 沟通记录页
│   └── Statistics.tsx   # 结案统计页
├── store/               # 状态管理
│   └── useCaseStore.ts  # 案件数据 store
├── types/               # 类型定义
│   └── index.ts         # 全部类型定义
├── utils/               # 工具函数
│   ├── mock.ts          # Mock 数据生成
│   ├── format.ts        # 格式化工具
│   └── export.ts        # 导出工具
├── App.tsx              # 根组件
├── main.tsx             # 入口文件
└── index.css            # 全局样式
```

## 6. 状态管理设计

使用 Zustand 管理全局状态，包含：

```typescript
interface CaseState {
  cases: Case[];
  currentCase: Case | null;
  evidence: Evidence[];
  communications: Communication[];
  filters: CaseFilters;
  // Actions
  setCases: (cases: Case[]) => void;
  setCurrentCase: (id: string) => void;
  addCase: (caseData: Partial<Case>) => void;
  updateCase: (id: string, data: Partial<Case>) => void;
  addEvidence: (caseId: string, files: File[]) => void;
  addCommunication: (caseId: string, msg: Partial<Communication>) => void;
  updateLiability: (caseId: string, data: Partial<Liability>) => void;
  updateCost: (caseId: string, data: Partial<Cost>) => void;
  setFilters: (filters: Partial<CaseFilters>) => void;
  getFilteredCases: () => Case[];
  getStatistics: () => StatisticsData;
}
```

## 7. 前端关键技术点

1. **数据持久化**: Zustand + localStorage 实现页面刷新数据不丢失
2. **Mock 数据**: 内置 15+ 条模拟案件数据，覆盖各种状态和损坏类型
3. **文件上传**: 使用 FileReader API 模拟文件上传，支持拖拽
4. **导出功能**: 使用 xlsx 库导出 Excel 结案材料
5. **图表渲染**: Chart.js 实现赔付金额趋势、损坏原因分布等图表
6. **表单验证**: 原生 HTML5 验证 + 自定义验证逻辑
7. **权限控制**: 基于角色的菜单和按钮显隐控制
