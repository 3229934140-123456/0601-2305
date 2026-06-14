import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Calendar, 
  Clock,
  ChevronDown,
  Ship,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Eye
} from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';
import { 
  formatDate, 
  getDeadlineStatus, 
  damageTypeMap, 
  getPortList, 
  getVesselList,
  formatCurrency,
  isCaseOverdue
} from '@/utils/format';
import { exportCasesToExcel } from '@/utils/export';
import type { CaseStatus, DamageType } from '@/types';

export default function CaseList() {
  const navigate = useNavigate();
  const { 
    cases, 
    filters, 
    setFilters, 
    resetFilters, 
    getFilteredCases,
    setCurrentCaseId,
    getOverdueCases 
  } = useCaseStore();
  
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  
  const filteredCases = getFilteredCases();
  const overdueCases = getOverdueCases();
  
  const ports = getPortList();
  const vessels = getVesselList();
  
  const stats = useMemo(() => ({
    total: cases.length,
    pending: cases.filter(c => c.status === 'pending').length,
    processing: cases.filter(c => c.status !== 'settled' && c.status !== 'closed').length,
    settled: cases.filter(c => c.status === 'settled' || c.status === 'closed').length,
    overdue: overdueCases.length,
    totalAmount: cases
      .filter(c => c.status === 'settled' || c.status === 'closed')
      .reduce((sum, c) => sum + (c.cost?.totalAmount || 0), 0),
  }), [cases, overdueCases]);

  const handleRowClick = (caseId: string) => {
    setCurrentCaseId(caseId);
    navigate(`/evidence/${caseId}`);
  };

  const handleSelectAll = () => {
    if (selectedRows.size === filteredCases.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredCases.map(c => c.id)));
    }
  };

  const handleSelectRow = (caseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSelected = new Set(selectedRows);
    if (newSelected.has(caseId)) {
      newSelected.delete(caseId);
    } else {
      newSelected.add(caseId);
    }
    setSelectedRows(newSelected);
  };

  const handleExport = () => {
    const casesToExport = selectedRows.size > 0
      ? filteredCases.filter(c => selectedRows.has(c.id))
      : filteredCases;
    exportCasesToExcel(casesToExport);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display mb-1">案件列表</h1>
          <p className="text-sm text-slate-500">管理所有货损理赔案件，支持多维度筛选和批量操作</p>
        </div>
        <button 
          onClick={() => navigate('/report')}
          className="btn btn-primary"
        >
          <Plus size={18} />
          新建报案
        </button>
      </div>

      {overdueCases.length > 0 && (
        <div className="bg-red-50 border border-red-200 p-4 flex items-start gap-3 animate-slide-up">
          <AlertTriangle size={20} className="text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-800 mb-1">
              逾期提醒
            </h3>
            <p className="text-sm text-red-700">
              当前有 <span className="font-bold">{overdueCases.length}</span> 个案件已超过处理时限，请优先处理。
            </p>
          </div>
          <button 
            onClick={() => setFilters({ status: '', keyword: '', vesselName: '', loadPort: '', dischargePort: '', damageType: '', startDate: '', endDate: '' })}
            className="text-sm text-red-600 hover:text-red-800 font-medium"
          >
            查看全部
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="card p-4 card-hover">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">案件总数</span>
            <FileText size={16} className="text-primary-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
        </div>
        <div className="card p-4 card-hover">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">待处理</span>
            <Clock size={16} className="text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
        </div>
        <div className="card p-4 card-hover">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">处理中</span>
            <Clock size={16} className="text-sky-500" />
          </div>
          <p className="text-2xl font-bold text-sky-600">{stats.processing}</p>
        </div>
        <div className="card p-4 card-hover">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">已结案</span>
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-emerald-600">{stats.settled}</p>
        </div>
        <div className="card p-4 card-hover">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">已逾期</span>
            <AlertTriangle size={16} className="text-red-500" />
          </div>
          <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
        </div>
        <div className="card p-4 card-hover">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">累计赔付</span>
            <FileText size={16} className="text-violet-500" />
          </div>
          <p className="text-xl font-bold text-violet-600">{formatCurrency(stats.totalAmount)}</p>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="relative flex-1 max-w-md">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜索案件编号、船名、箱号、报案人..."
                  value={filters.keyword}
                  onChange={(e) => setFilters({ keyword: e.target.value })}
                  className="input-field pl-9"
                />
              </div>
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`btn ${showFilters ? 'btn-secondary' : 'btn-ghost'}`}
              >
                <Filter size={16} />
                筛选
                <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              {selectedRows.size > 0 && (
                <span className="text-sm text-slate-500">
                  已选择 {selectedRows.size} 项
                </span>
              )}
              <button
                onClick={handleExport}
                className="btn btn-secondary"
              >
                <Download size={16} />
                导出 Excel
              </button>
            </div>
          </div>
          
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up">
              <div>
                <label className="input-label">船名</label>
                <select
                  value={filters.vesselName}
                  onChange={(e) => setFilters({ vesselName: e.target.value })}
                  className="input-field"
                >
                  <option value="">全部</option>
                  {vessels.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="input-label">装货港</label>
                <select
                  value={filters.loadPort}
                  onChange={(e) => setFilters({ loadPort: e.target.value })}
                  className="input-field"
                >
                  <option value="">全部</option>
                  {ports.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="input-label">卸货港</label>
                <select
                  value={filters.dischargePort}
                  onChange={(e) => setFilters({ dischargePort: e.target.value })}
                  className="input-field"
                >
                  <option value="">全部</option>
                  {ports.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="input-label">案件状态</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ status: e.target.value as CaseStatus | '' })}
                  className="input-field"
                >
                  <option value="">全部</option>
                  <option value="pending">待处理</option>
                  <option value="surveying">查勘中</option>
                  <option value="judging">责任判定中</option>
                  <option value="negotiating">协商中</option>
                  <option value="settled">已结案</option>
                  <option value="closed">已关闭</option>
                </select>
              </div>
              <div>
                <label className="input-label">损坏类型</label>
                <select
                  value={filters.damageType}
                  onChange={(e) => setFilters({ damageType: e.target.value as DamageType | '' })}
                  className="input-field"
                >
                  <option value="">全部</option>
                  <option value="damage">破损</option>
                  <option value="shortage">短少</option>
                  <option value="wet">湿损</option>
                  <option value="contamination">污染</option>
                  <option value="other">其他</option>
                </select>
              </div>
              <div>
                <label className="input-label">报案日期起</label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ startDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="input-label">报案日期止</label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ endDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={resetFilters}
                  className="btn btn-ghost w-full"
                >
                  重置筛选
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          {filteredCases.length === 0 ? (
            <EmptyState
              title="暂无案件数据"
              description="没有找到符合筛选条件的案件，请调整筛选条件或创建新的报案"
              action={
                <button 
                  onClick={() => navigate('/report')}
                  className="btn btn-primary"
                >
                  <Plus size={16} />
                  新建报案
                </button>
              }
            />
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header w-12">
                    <input
                      type="checkbox"
                      checked={selectedRows.size === filteredCases.length && filteredCases.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4"
                    />
                  </th>
                  <th className="table-header">案件编号</th>
                  <th className="table-header">船名/航次</th>
                  <th className="table-header">箱号</th>
                  <th className="table-header">装卸港</th>
                  <th className="table-header">损坏类型</th>
                  <th className="table-header">报案人</th>
                  <th className="table-header">状态</th>
                  <th className="table-header">处理时限</th>
                  <th className="table-header">赔付金额</th>
                  <th className="table-header text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((caseItem, index) => {
                  const deadlineStatus = getDeadlineStatus(caseItem.deadline);
                  const overdue = isCaseOverdue(caseItem);
                  
                  return (
                    <tr
                      key={caseItem.id}
                      onClick={() => handleRowClick(caseItem.id)}
                      className={`
                        cursor-pointer transition-colors hover:bg-slate-50
                        ${overdue ? 'bg-red-50/50' : index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                      `}
                    >
                      <td className="table-cell">
                        <input
                          type="checkbox"
                          checked={selectedRows.has(caseItem.id)}
                          onChange={(e) => {}}
                          onClick={(e) => handleSelectRow(caseItem.id, e)}
                          className="w-4 h-4"
                        />
                      </td>
                      <td className="table-cell">
                        <div>
                          <p className="font-medium text-primary-800">{caseItem.caseNo}</p>
                          <p className="text-xs text-slate-500">{formatDate(caseItem.reportTime)}</p>
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1">
                          <Ship size={12} className="text-slate-400" />
                          <span className="font-medium">{caseItem.vesselName}</span>
                        </div>
                        <p className="text-xs text-slate-500">{caseItem.voyageNo}</p>
                      </td>
                      <td className="table-cell font-mono text-sm">{caseItem.containerNo}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 text-sm">
                          <MapPin size={12} className="text-slate-400" />
                          {caseItem.loadPort} → {caseItem.dischargePort}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="inline-flex items-center gap-1 text-sm">
                          {damageTypeMap[caseItem.damageType].label}
                        </span>
                      </td>
                      <td className="table-cell">{caseItem.reporterName}</td>
                      <td className="table-cell">
                        <StatusBadge status={caseItem.status} />
                      </td>
                      <td className="table-cell">
                        <span className={`text-xs px-2 py-1 ${deadlineStatus.color}`}>
                          {deadlineStatus.label}
                        </span>
                      </td>
                      <td className="table-cell font-medium">
                        {caseItem.cost ? formatCurrency(caseItem.cost.totalAmount) : '-'}
                      </td>
                      <td className="table-cell text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(caseItem.id);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs text-primary-600 hover:bg-primary-50 transition-colors"
                        >
                          <Eye size={14} />
                          查看
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        
        <div className="p-4 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>共 {filteredCases.length} 条记录</span>
          {selectedRows.size > 0 && (
            <span>已选择 {selectedRows.size} 条</span>
          )}
        </div>
      </div>
    </div>
  );
}
