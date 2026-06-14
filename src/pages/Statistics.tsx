import { useMemo, useState } from 'react';
import { 
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line as LineChart, Bar as BarChart, Pie as PieChart } from 'react-chartjs-2';
import { 
  TrendingUp, 
  FileText, 
  CheckCircle2, 
  AlertTriangle,
  DollarSign,
  Clock,
  MapPin,
  AlertCircle,
  Filter,
  X,
  RotateCcw,
  Ship
} from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { 
  formatCurrency, 
  damageTypeMap, 
  statusMap, 
  getVesselList, 
  getPortList 
} from '@/utils/format';
import type { DamageType } from '@/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface StatsFilters {
  vesselName: string;
  port: string;
  damageType: DamageType | '';
  startDate: string;
  endDate: string;
}

const initialFilters: StatsFilters = {
  vesselName: '',
  port: '',
  damageType: '',
  startDate: '',
  endDate: '',
};

export default function Statistics() {
  const { getFilteredStatistics } = useCaseStore();
  const [filters, setFilters] = useState<StatsFilters>(initialFilters);
  const [activeFilters, setActiveFilters] = useState<StatsFilters>(initialFilters);
  
  const vessels = getVesselList();
  const ports = getPortList();
  const damageTypes = Object.entries(damageTypeMap).map(([key, val]) => ({
    value: key as DamageType,
    label: val.label,
  }));
  
  const stats = useMemo(() => {
    return getFilteredStatistics(activeFilters);
  }, [activeFilters, getFilteredStatistics]);
  
  const hasActiveFilters = activeFilters.vesselName || activeFilters.port || 
    activeFilters.damageType || activeFilters.startDate || activeFilters.endDate;
  
  const handleFilterChange = (key: keyof StatsFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  
  const handleApplyFilters = () => {
    setActiveFilters({ ...filters });
  };
  
  const handleResetFilters = () => {
    setFilters(initialFilters);
    setActiveFilters(initialFilters);
  };
  
  const lineChartData = useMemo(() => ({
    labels: stats.monthlyAmount.map(m => m.month),
    datasets: [{
      label: '赔付金额',
      data: stats.monthlyAmount.map(m => m.amount),
      borderColor: '#0F2B4A',
      backgroundColor: 'rgba(15, 43, 74, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#0F2B4A',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 4,
    }],
  }), [stats.monthlyAmount]);
  
  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => formatCurrency(context.parsed.y),
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: any) => (value / 10000) + '万',
        },
      },
    },
  };
  
  const damageChartData = useMemo(() => ({
    labels: stats.damageTypeDistribution
      .filter(d => d.count > 0)
      .map(d => damageTypeMap[d.type].label),
    datasets: [{
      label: '案件数量',
      data: stats.damageTypeDistribution
        .filter(d => d.count > 0)
        .map(d => d.count),
      backgroundColor: [
        '#EF4444',
        '#F59E0B',
        '#0EA5E9',
        '#8B5CF6',
        '#6B7280',
      ],
    }],
  }), [stats.damageTypeDistribution]);
  
  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          padding: 15,
          usePointStyle: true,
          pointStyle: 'rect',
        },
      },
    },
  };
  
  const portChartData = useMemo(() => ({
    labels: stats.portDistribution.map(p => p.port),
    datasets: [{
      label: '案件数量',
      data: stats.portDistribution.map(p => p.count),
      backgroundColor: '#0F2B4A',
    }],
  }), [stats.portDistribution]);
  
  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 },
      },
    },
  };
  
  const statusChartData = useMemo(() => ({
    labels: stats.statusDistribution
      .filter(s => s.count > 0)
      .map(s => statusMap[s.status].label),
    datasets: [{
      label: '案件数量',
      data: stats.statusDistribution
        .filter(s => s.count > 0)
        .map(s => s.count),
      backgroundColor: stats.statusDistribution
        .filter(s => s.count > 0)
        .map(s => {
          const colors: Record<string, string> = {
            pending: '#F59E0B',
            surveying: '#0EA5E9',
            judging: '#8B5CF6',
            negotiating: '#F97316',
            settled: '#10B981',
            closed: '#6B7280',
          };
          return colors[s.status] || '#6B7280';
        }),
    }],
  }), [stats.statusDistribution]);

  const statCards = [
    { 
      label: '案件总数', 
      value: stats.totalCases, 
      icon: FileText, 
      color: 'text-primary-600', 
      bgColor: 'bg-primary-50' 
    },
    { 
      label: '已结案', 
      value: stats.settledCases, 
      icon: CheckCircle2, 
      color: 'text-emerald-600', 
      bgColor: 'bg-emerald-50' 
    },
    { 
      label: '待处理', 
      value: stats.pendingCases, 
      icon: Clock, 
      color: 'text-amber-600', 
      bgColor: 'bg-amber-50' 
    },
    { 
      label: '已逾期', 
      value: stats.overdueCases, 
      icon: AlertTriangle, 
      color: 'text-red-600', 
      bgColor: 'bg-red-50' 
    },
    { 
      label: '累计赔付', 
      value: formatCurrency(stats.totalAmount), 
      icon: DollarSign, 
      color: 'text-violet-600', 
      bgColor: 'bg-violet-50' 
    },
    { 
      label: '平均处理天数', 
      value: stats.averageProcessingDays + ' 天', 
      icon: TrendingUp, 
      color: 'text-sky-600', 
      bgColor: 'bg-sky-50' 
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">结案统计</h1>
          <p className="text-sm text-slate-500">赔付金额统计、案件状态分布、高发原因复盘</p>
        </div>
      </div>
      
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={18} className="text-primary-600" />
          <h3 className="font-semibold">分析筛选</h3>
          {hasActiveFilters && (
            <button 
              onClick={handleResetFilters}
              className="ml-auto text-sm text-slate-500 hover:text-primary-600 flex items-center gap-1"
            >
              <RotateCcw size={14} />
              重置筛选
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
          <div>
            <label className="input-label">船名</label>
            <select
              value={filters.vesselName}
              onChange={(e) => handleFilterChange('vesselName', e.target.value)}
              className="input-field"
            >
              <option value="">全部船名</option>
              {vessels.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="input-label">港口</label>
            <select
              value={filters.port}
              onChange={(e) => handleFilterChange('port', e.target.value)}
              className="input-field"
            >
              <option value="">全部港口</option>
              {ports.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="input-label">损坏类型</label>
            <select
              value={filters.damageType}
              onChange={(e) => handleFilterChange('damageType', e.target.value as DamageType | '')}
              className="input-field"
            >
              <option value="">全部类型</option>
              {damageTypes.map(d => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="input-label">开始日期</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="input-field"
            />
          </div>
          
          <div>
            <label className="input-label">结束日期</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            {activeFilters.vesselName && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 text-sm">
                <Ship size={12} />
                {activeFilters.vesselName}
                <button onClick={() => handleFilterChange('vesselName', '')} className="ml-1 hover:text-primary-900">
                  <X size={12} />
                </button>
              </span>
            )}
            {activeFilters.port && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 text-sm">
                <MapPin size={12} />
                {activeFilters.port}
                <button onClick={() => handleFilterChange('port', '')} className="ml-1 hover:text-primary-900">
                  <X size={12} />
                </button>
              </span>
            )}
            {activeFilters.damageType && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 text-sm">
                <AlertCircle size={12} />
                {damageTypeMap[activeFilters.damageType].label}
                <button onClick={() => handleFilterChange('damageType', '')} className="ml-1 hover:text-primary-900">
                  <X size={12} />
                </button>
              </span>
            )}
            {(activeFilters.startDate || activeFilters.endDate) && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 text-sm">
                <Clock size={12} />
                {activeFilters.startDate || '不限'} 至 {activeFilters.endDate || '不限'}
              </span>
            )}
            {!hasActiveFilters && (
              <span className="text-sm text-slate-400">未筛选 - 显示全部数据</span>
            )}
          </div>
          
          <button onClick={handleApplyFilters} className="btn btn-primary text-sm">
            <Filter size={14} />
            应用筛选
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card, index) => (
          <div 
            key={card.label} 
            className="card p-4 card-hover animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className={`w-10 h-10 ${card.bgColor} flex items-center justify-center mb-3`}>
              <card.icon size={18} className={card.color} />
            </div>
            <p className="text-xs text-slate-500 mb-1">{card.label}</p>
            <p className="text-xl font-bold text-slate-800">{card.value}</p>
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary-600" />
            赔付金额趋势
          </h3>
          <div className="h-72">
            <LineChart data={lineChartData} options={lineChartOptions} />
          </div>
        </div>
        
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertCircle size={18} className="text-primary-600" />
            损坏类型分布
          </h3>
          <div className="h-72 flex items-center">
            <PieChart data={damageChartData} options={pieChartOptions} />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MapPin size={18} className="text-primary-600" />
            高发港口排行
          </h3>
          <div className="h-72">
            <BarChart data={portChartData} options={barChartOptions} />
          </div>
        </div>
        
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FileText size={18} className="text-primary-600" />
            案件状态分布
          </h3>
          <div className="h-72 flex items-center">
            <PieChart data={statusChartData} options={pieChartOptions} />
          </div>
        </div>
      </div>
      
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <AlertCircle size={18} className="text-primary-600" />
          原因复盘与改进建议
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.damageTypeDistribution
            .filter(d => d.count > 0)
            .sort((a, b) => b.count - a.count)
            .map((item, index) => {
              const suggestions: Record<string, string> = {
                damage: '加强装卸作业培训，规范操作流程，定期检查集装箱状况',
                shortage: '完善封条管理制度，加强装卸点监控，明确交接责任',
                wet: '检查集装箱密封性能，完善舱盖防水措施，关注天气变化',
                contamination: '加强集装箱清洁检验，规范货物衬垫隔离措施',
                other: '建立健全风险评估机制，提前识别潜在风险',
              };
              
              return (
                <div 
                  key={item.type} 
                  className="p-4 border border-slate-200 hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 bg-primary-100 text-primary-700 font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {damageTypeMap[item.type].label}
                      </span>
                    </div>
                    <span className="text-2xl font-bold text-primary-700">{item.count}</span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {suggestions[item.type]}
                  </p>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
