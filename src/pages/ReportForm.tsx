import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Save, 
  ArrowLeft, 
  Check,
  User,
  Phone,
  Ship,
  MapPin,
  Package,
  FileText,
  Calendar,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { formatISO } from 'date-fns';
import type { DamageType } from '@/types';
import { getPortList, getVesselList, getSurveyorList } from '@/utils/format';

const damageTypes: { value: DamageType; label: string; desc: string }[] = [
  { value: 'damage', label: '破损', desc: '集装箱或货物物理损坏' },
  { value: 'shortage', label: '短少', desc: '货物数量缺失' },
  { value: 'wet', label: '湿损', desc: '货物受潮或水浸' },
  { value: 'contamination', label: '污染', desc: '货物被污染' },
  { value: 'other', label: '其他', desc: '其他损坏类型' },
];

export default function ReportForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addCase, updateCase, cases, setCurrentCaseId } = useCaseStore();
  
  const existingCase = id ? cases.find(c => c.id === id) : undefined;
  const isEdit = !!existingCase;
  
  const [formData, setFormData] = useState({
    reporterName: existingCase?.reporterName || '',
    reporterPhone: existingCase?.reporterPhone || '',
    vesselName: existingCase?.vesselName || '',
    voyageNo: existingCase?.voyageNo || '',
    loadPort: existingCase?.loadPort || '',
    dischargePort: existingCase?.dischargePort || '',
    blNo: existingCase?.blNo || '',
    containerNo: existingCase?.containerNo || '',
    sealNo: existingCase?.sealNo || '',
    cargoDesc: existingCase?.cargoDesc || '',
    damageType: existingCase?.damageType || 'damage' as DamageType,
    surveyor: existingCase?.surveyor || '',
    deadline: existingCase?.deadline?.split('T')[0] || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const ports = getPortList();
  const vessels = getVesselList();
  const surveyors = getSurveyorList();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.reporterName.trim()) newErrors.reporterName = '请输入报案人姓名';
    if (!formData.reporterPhone.trim()) newErrors.reporterPhone = '请输入联系电话';
    if (!formData.vesselName.trim()) newErrors.vesselName = '请选择船名';
    if (!formData.voyageNo.trim()) newErrors.voyageNo = '请输入航次号';
    if (!formData.loadPort.trim()) newErrors.loadPort = '请选择装货港';
    if (!formData.dischargePort.trim()) newErrors.dischargePort = '请选择卸货港';
    if (!formData.containerNo.trim()) newErrors.containerNo = '请输入箱号';
    if (!formData.cargoDesc.trim()) newErrors.cargoDesc = '请输入货物描述';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    const caseData = {
      ...formData,
      deadline: formatISO(new Date(formData.deadline)),
    };
    
    if (isEdit && id) {
      updateCase(id, caseData);
      setCurrentCaseId(id);
      navigate(`/evidence/${id}`);
    } else {
      const newCase = addCase(caseData);
      setSaved(true);
      setTimeout(() => {
        setCurrentCaseId(newCase.id);
        navigate(`/evidence/${newCase.id}`);
      }, 1000);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  if (saved) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center animate-slide-up">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={40} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">报案提交成功</h2>
          <p className="text-slate-500 mb-6">正在跳转到证据上传页面...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/')}
            className="p-2 text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold font-display mb-1">
              {isEdit ? '编辑报案' : '新建报案'}
            </h1>
            <p className="text-sm text-slate-500">
              请填写案件基本信息，带 <span className="text-red-500">*</span> 为必填项
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-6">
            <User size={20} className="text-primary-600" />
            <h2 className="text-lg font-semibold">基本信息</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="input-label">
                报案人 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.reporterName}
                onChange={(e) => handleChange('reporterName', e.target.value)}
                className={`input-field ${errors.reporterName ? 'border-red-500' : ''}`}
                placeholder="请输入报案人姓名"
              />
              {errors.reporterName && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.reporterName}
                </p>
              )}
            </div>
            
            <div>
              <label className="input-label">
                联系电话 <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.reporterPhone}
                onChange={(e) => handleChange('reporterPhone', e.target.value)}
                className={`input-field ${errors.reporterPhone ? 'border-red-500' : ''}`}
                placeholder="请输入联系电话"
              />
              {errors.reporterPhone && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.reporterPhone}
                </p>
              )}
            </div>
            
            <div>
              <label className="input-label">查勘人</label>
              <select
                value={formData.surveyor}
                onChange={(e) => handleChange('surveyor', e.target.value)}
                className="input-field"
              >
                <option value="">请选择查勘人（可选）</option>
                {surveyors.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-6">
            <Ship size={20} className="text-primary-600" />
            <h2 className="text-lg font-semibold">航次信息</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="input-label">
                船名 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.vesselName}
                onChange={(e) => handleChange('vesselName', e.target.value)}
                className={`input-field ${errors.vesselName ? 'border-red-500' : ''}`}
              >
                <option value="">请选择船名</option>
                {vessels.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
              {errors.vesselName && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.vesselName}
                </p>
              )}
            </div>
            
            <div>
              <label className="input-label">
                航次号 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.voyageNo}
                onChange={(e) => handleChange('voyageNo', e.target.value)}
                className={`input-field ${errors.voyageNo ? 'border-red-500' : ''}`}
                placeholder="例如: V2024001"
              />
              {errors.voyageNo && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.voyageNo}
                </p>
              )}
            </div>
            
            <div>
              <label className="input-label">提单号</label>
              <input
                type="text"
                value={formData.blNo}
                onChange={(e) => handleChange('blNo', e.target.value)}
                className="input-field"
                placeholder="请输入提单号"
              />
            </div>
            
            <div>
              <label className="input-label">
                装货港 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.loadPort}
                onChange={(e) => handleChange('loadPort', e.target.value)}
                className={`input-field ${errors.loadPort ? 'border-red-500' : ''}`}
              >
                <option value="">请选择装货港</option>
                {ports.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {errors.loadPort && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.loadPort}
                </p>
              )}
            </div>
            
            <div>
              <label className="input-label">
                卸货港 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.dischargePort}
                onChange={(e) => handleChange('dischargePort', e.target.value)}
                className={`input-field ${errors.dischargePort ? 'border-red-500' : ''}`}
              >
                <option value="">请选择卸货港</option>
                {ports.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {errors.dischargePort && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.dischargePort}
                </p>
              )}
            </div>
            
            <div>
              <label className="input-label">
                处理时限 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => handleChange('deadline', e.target.value)}
                  className="input-field pl-9"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-6">
            <Package size={20} className="text-primary-600" />
            <h2 className="text-lg font-semibold">货物信息</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="input-label">
                箱号 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.containerNo}
                onChange={(e) => handleChange('containerNo', e.target.value)}
                className={`input-field font-mono ${errors.containerNo ? 'border-red-500' : ''}`}
                placeholder="例如: MSKU1234567"
              />
              {errors.containerNo && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.containerNo}
                </p>
              )}
            </div>
            
            <div>
              <label className="input-label">铅封号</label>
              <input
                type="text"
                value={formData.sealNo}
                onChange={(e) => handleChange('sealNo', e.target.value)}
                className="input-field font-mono"
                placeholder="请输入铅封号"
              />
            </div>
            
            <div>
              <label className="input-label">
                损坏类型 <span className="text-red-500">*</span>
              </label>
              <div className="hidden">{formData.damageType}</div>
            </div>
          </div>
          
          <div className="mb-6">
            <label className="input-label">
              货物描述 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.cargoDesc}
              onChange={(e) => handleChange('cargoDesc', e.target.value)}
              rows={3}
              className={`input-field ${errors.cargoDesc ? 'border-red-500' : ''}`}
              placeholder="请详细描述货物信息，包括品名、数量、包装方式等"
            />
            {errors.cargoDesc && (
              <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.cargoDesc}
              </p>
            )}
          </div>
          
          <div>
            <label className="input-label mb-3">
              选择损坏类型 <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {damageTypes.map(dt => (
                <button
                  key={dt.value}
                  type="button"
                  onClick={() => handleChange('damageType', dt.value)}
                  className={`
                    p-4 border-2 text-left transition-all duration-200
                    ${formData.damageType === dt.value
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                    }
                  `}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-slate-800">{dt.label}</span>
                    {formData.damageType === dt.value && (
                      <Check size={16} className="text-primary-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{dt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn btn-ghost"
          >
            取消
          </button>
          <button
            type="submit"
            className="btn btn-primary"
          >
            <Save size={16} />
            {isEdit ? '保存修改' : '提交报案'}
          </button>
        </div>
      </form>
    </div>
  );
}
