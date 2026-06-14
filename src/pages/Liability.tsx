import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  UserPlus, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Save,
  User,
  Clock,
  Scale,
  ArrowRight,
  ChevronDown,
  RotateCcw,
  AlertTriangle
} from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import CaseHeader from '@/components/CaseHeader';
import Timeline from '@/components/Timeline';
import StatusBadge from '@/components/StatusBadge';
import { getSurveyorList, formatDate, formatCurrency, statusMap } from '@/utils/format';
import type { TimelineItem } from '@/components/Timeline';
import type { CaseStatus } from '@/types';

const liableParties = ['承运人', '码头', '保险公司', '货主', '第三方'];
const damageReasons = [
  '恶劣天气导致船舱进水',
  '装卸操作不当造成破损',
  '集装箱密封不良',
  '货物本身质量问题',
  '运输途中被盗',
  '船舶不适航',
  '不明原因',
];

export default function Liability() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cases, updateLiability, currentUser, updateCaseStatus } = useCaseStore();
  
  const caseItem = cases.find(c => c.id === id);
  const existingLiability = caseItem?.liability;
  
  const [showSurveyorModal, setShowSurveyorModal] = useState(false);
  const [formData, setFormData] = useState({
    surveyorId: existingLiability?.surveyorId || '',
    surveyorName: caseItem?.surveyor || '',
    surveyOpinion: existingLiability?.surveyOpinion || '',
    liableParty: existingLiability?.liableParty || '',
    liabilityRatio: existingLiability?.liabilityRatio || '100%',
    damageReason: existingLiability?.damageReason || '',
    suggestion: existingLiability?.suggestion || '',
  });
  
  const surveyors = getSurveyorList();
  
  const timelineItems: TimelineItem[] = caseItem ? [
    {
      id: '1',
      title: '案件创建',
      description: `${caseItem.reporterName} 提交报案`,
      time: caseItem.createdAt,
      user: caseItem.reporterName,
      type: 'created',
    },
    {
      id: '2',
      title: '证据上传',
      description: '已上传相关证据材料',
      time: caseItem.createdAt,
      user: caseItem.reporterName,
      type: 'document',
    },
    caseItem.surveyor ? {
      id: '3',
      title: '查勘分派',
      description: `分派查勘员 ${caseItem.surveyor} 进行现场检验`,
      time: caseItem.reportTime,
      user: currentUser.name,
      type: 'updated',
    } : null,
    caseItem.liability?.confirmTime ? {
      id: '4',
      title: '查勘完成',
      description: caseItem.liability.surveyOpinion.slice(0, 50) + '...',
      time: caseItem.liability.confirmTime,
      user: caseItem.surveyor,
      type: 'completed',
    } : null,
  ].filter(Boolean) as TimelineItem[] : [];

  const handleAssignSurveyor = (surveyor: typeof surveyors[0]) => {
    if (!id) return;
    updateLiability(id, {
      surveyorId: surveyor.id,
      surveyorName: surveyor.name,
    });
    setFormData(prev => ({
      ...prev,
      surveyorId: surveyor.id,
      surveyorName: surveyor.name,
    }));
    updateCaseStatus(id, 'surveying');
    setShowSurveyorModal(false);
  };

  const handleSave = () => {
    if (!id) return;
    
    updateLiability(id, {
      surveyOpinion: formData.surveyOpinion,
      liableParty: formData.liableParty,
      liabilityRatio: formData.liabilityRatio,
      damageReason: formData.damageReason,
      suggestion: formData.suggestion,
      confirmTime: new Date().toISOString(),
    });
    
    const earlyStatuses: CaseStatus[] = ['pending', 'surveying'];
    if (caseItem && earlyStatuses.includes(caseItem.status)) {
      updateCaseStatus(id, 'judging');
    }
  };

  const handleReopen = () => {
    if (!id) return;
    if (confirm('确定要重新处理此案件吗？案件状态将回退到责任判定中。')) {
      updateCaseStatus(id, 'judging');
    }
  };

  const handleNext = () => {
    handleSave();
    if (id) navigate(`/cost/${id}`);
  };

  if (!caseItem) {
    return <div className="text-center py-16 text-slate-500">案件不存在</div>;
  }

  const isAdvancedStatus = caseItem && ['negotiating', 'settled', 'closed'].includes(caseItem.status);

  return (
    <div className="space-y-6">
      <CaseHeader />
      
      {isAdvancedStatus && (
        <div className="bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-amber-800 font-medium">案件已进入{isAdvancedStatus ? '协商' : ''}阶段</p>
            <p className="text-sm text-amber-700 mt-1">当前案件状态为「{caseItem?.status && statusMap[caseItem.status]?.label}」，保存责任判定意见不会自动回退状态。如需重新处理，请点击右侧按钮。</p>
          </div>
          <button onClick={handleReopen} className="btn btn-secondary text-sm">
            <RotateCcw size={14} />
            重新处理
          </button>
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">责任判定</h1>
          <p className="text-sm text-slate-500">分派查勘人、记录调查意见、认定责任方</p>
        </div>
        <button onClick={handleNext} className="btn btn-primary">
          下一步：费用核算
          <ArrowRight size={16} />
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <User size={20} className="text-primary-600" />
                <h2 className="text-lg font-semibold">查勘分派</h2>
              </div>
              
              <button
                onClick={() => setShowSurveyorModal(true)}
                className="btn btn-secondary text-sm"
              >
                <UserPlus size={14} />
                {formData.surveyorName ? '更换查勘人' : '分派查勘人'}
              </button>
            </div>
            
            {formData.surveyorName ? (
              <div className="flex items-center gap-4 p-4 bg-primary-50 border border-primary-100">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <User size={24} className="text-primary-700" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">{formData.surveyorName}</p>
                  <p className="text-sm text-slate-500">查勘员</p>
                </div>
                <StatusBadge status="surveying" />
              </div>
            ) : (
              <div className="text-center py-8 border-2 border-dashed border-slate-200">
                <UserPlus size={32} className="mx-auto text-slate-400 mb-2" />
                <p className="text-slate-500">尚未分派查勘人</p>
                <button
                  onClick={() => setShowSurveyorModal(true)}
                  className="btn btn-primary mt-4 text-sm"
                >
                  立即分派
                </button>
              </div>
            )}
          </div>
          
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-6">
              <FileText size={20} className="text-primary-600" />
              <h2 className="text-lg font-semibold">调查意见</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="input-label">查勘意见</label>
                <textarea
                  value={formData.surveyOpinion}
                  onChange={(e) => setFormData(prev => ({ ...prev, surveyOpinion: e.target.value }))}
                  rows={4}
                  className="input-field"
                  placeholder="请详细描述查勘情况，包括损坏部位、程度、可能原因等"
                />
              </div>
              
              <div>
                <label className="input-label">损坏原因</label>
                <select
                  value={formData.damageReason}
                  onChange={(e) => setFormData(prev => ({ ...prev, damageReason: e.target.value }))}
                  className="input-field"
                >
                  <option value="">请选择损坏原因</option>
                  {damageReasons.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="input-label">责任方</label>
                  <select
                    value={formData.liableParty}
                    onChange={(e) => setFormData(prev => ({ ...prev, liableParty: e.target.value }))}
                    className="input-field"
                  >
                    <option value="">请认定责任方</option>
                    {liableParties.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="input-label">责任比例</label>
                  <input
                    type="text"
                    value={formData.liabilityRatio}
                    onChange={(e) => setFormData(prev => ({ ...prev, liabilityRatio: e.target.value }))}
                    className="input-field"
                    placeholder="例如: 80%"
                  />
                </div>
              </div>
              
              <div>
                <label className="input-label">赔付建议</label>
                <textarea
                  value={formData.suggestion}
                  onChange={(e) => setFormData(prev => ({ ...prev, suggestion: e.target.value }))}
                  rows={3}
                  className="input-field"
                  placeholder="请给出具体的赔付建议和理由"
                />
              </div>
              
              <div className="flex justify-end">
                <button onClick={handleSave} className="btn btn-primary">
                  <Save size={16} />
                  保存判定结果
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} className="text-primary-600" />
              <h3 className="font-semibold">处理时间线</h3>
            </div>
            <Timeline items={timelineItems} />
          </div>
          
          {caseItem.cost && (
            <div className="card p-6 bg-gradient-to-br from-primary-50 to-white">
              <div className="flex items-center gap-2 mb-4">
                <Scale size={18} className="text-primary-600" />
                <h3 className="font-semibold">赔付预估</h3>
              </div>
              <div className="text-center py-4">
                <p className="text-sm text-slate-500 mb-1">建议赔付金额</p>
                <p className="text-3xl font-bold text-primary-700">
                  {formatCurrency(caseItem.cost.totalAmount)}
                </p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">货物损失</span>
                  <span>{formatCurrency(caseItem.cost.cargoLoss)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">施救费用</span>
                  <span>{formatCurrency(caseItem.cost.salvageCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">免赔额</span>
                  <span className="text-red-500">-{formatCurrency(caseItem.cost.deductible)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {showSurveyorModal && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
          onClick={() => setShowSurveyorModal(false)}
        >
          <div 
            className="bg-white w-full max-w-md p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">选择查勘人</h3>
            <div className="space-y-2">
              {surveyors.map(surveyor => (
                <button
                  key={surveyor.id}
                  onClick={() => handleAssignSurveyor(surveyor)}
                  className="w-full flex items-center gap-3 p-3 border border-slate-200 hover:border-primary-500 hover:bg-primary-50 transition-colors text-left"
                >
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <User size={18} className="text-primary-700" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{surveyor.name}</p>
                    <p className="text-xs text-slate-500">资深查勘员</p>
                  </div>
                  <ChevronDown size={18} className="text-slate-400 -rotate-90" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
