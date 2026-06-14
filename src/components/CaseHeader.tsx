import { useParams, useNavigate } from 'react-router-dom';
import { Ship, Package, User, Phone, Calendar, Clock, MapPin, FileText } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import StatusBadge from './StatusBadge';
import { formatDate, getDeadlineStatus, damageTypeMap } from '@/utils/format';

export default function CaseHeader() {
  const { id } = useParams();
  const navigate = useNavigate();
  const caseItem = useCaseStore(state => state.cases.find(c => c.id === id));
  
  if (!caseItem) {
    return (
      <div className="card p-6 mb-6">
        <p className="text-slate-500">案件不存在</p>
      </div>
    );
  }
  
  const deadlineStatus = getDeadlineStatus(caseItem.deadline);
  
  return (
    <div className="card p-6 mb-6 animate-slide-up">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold font-display">{caseItem.caseNo}</h2>
            <StatusBadge status={caseItem.status} />
            <span className={`text-xs px-2 py-1 ${deadlineStatus.color}`}>
              {deadlineStatus.label}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <FileText size={14} />
              报案时间: {formatDate(caseItem.reportTime)}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={14} />
              处理时限: {formatDate(caseItem.deadline, 'yyyy-MM-dd')}
            </span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => navigate('/')}
            className="btn btn-ghost"
          >
            返回列表
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-3 bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Ship size={12} />
            船名航次
          </div>
          <p className="text-sm font-medium text-slate-800">
            {caseItem.vesselName}
          </p>
          <p className="text-xs text-slate-500">{caseItem.voyageNo}</p>
        </div>
        
        <div className="p-3 bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Package size={12} />
            箱号
          </div>
          <p className="text-sm font-medium text-slate-800 font-mono">
            {caseItem.containerNo}
          </p>
          <p className="text-xs text-slate-500">封条: {caseItem.sealNo}</p>
        </div>
        
        <div className="p-3 bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <MapPin size={12} />
            装卸港
          </div>
          <p className="text-sm font-medium text-slate-800">
            {caseItem.loadPort} → {caseItem.dischargePort}
          </p>
          <p className="text-xs text-slate-500">提单: {caseItem.blNo}</p>
        </div>
        
        <div className="p-3 bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <FileText size={12} />
            损坏类型
          </div>
          <p className="text-sm font-medium text-slate-800">
            {damageTypeMap[caseItem.damageType].label}
          </p>
        </div>
        
        <div className="p-3 bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <User size={12} />
            报案人
          </div>
          <p className="text-sm font-medium text-slate-800">
            {caseItem.reporterName}
          </p>
          <p className="text-xs text-slate-500">查勘人: {caseItem.surveyor || '-'}</p>
        </div>
        
        <div className="p-3 bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Phone size={12} />
            联系电话
          </div>
          <p className="text-sm font-medium text-slate-800">
            {caseItem.reporterPhone}
          </p>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 border border-blue-100">
        <p className="text-sm text-blue-800">
          <span className="font-medium">货物描述:</span> {caseItem.cargoDesc}
        </p>
      </div>
    </div>
  );
}
