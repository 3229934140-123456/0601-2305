import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Calculator, 
  FileText, 
  Save, 
  CheckCircle2,
  Download,
  Plus,
  Trash2,
  ArrowRight,
  User,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import CaseHeader from '@/components/CaseHeader';
import { formatCurrency, formatDate } from '@/utils/format';
import { exportCaseDetailsToExcel } from '@/utils/export';
import { generateId } from '@/utils/format';
import type { NegotiationRecord } from '@/types';
import { formatISO } from 'date-fns';

export default function CostAccount() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cases, getEvidence, getCommunications, updateCost, updateCaseStatus, currentUser } = useCaseStore();
  
  const caseItem = cases.find(c => c.id === id);
  const existingCost = caseItem?.cost;
  const evidence = id ? getEvidence(id) : [];
  const communications = id ? getCommunications(id) : [];
  
  const [formData, setFormData] = useState({
    cargoLoss: existingCost?.cargoLoss || 0,
    salvageCost: existingCost?.salvageCost || 0,
    surveyCost: existingCost?.surveyCost || 0,
    deductible: existingCost?.deductible || 0,
    negotiationResult: existingCost?.negotiationResult || '',
  });
  
  const [negotiationHistory, setNegotiationHistory] = useState<NegotiationRecord[]>(
    existingCost?.negotiationHistory || []
  );
  
  const [showNegotiationModal, setShowNegotiationModal] = useState(false);
  const [newNegotiation, setNewNegotiation] = useState({
    round: negotiationHistory.length + 1,
    amount: 0,
    party: '保险方',
    comment: '',
  });

  const totalAmount = useMemo(() => {
    return formData.cargoLoss + formData.salvageCost + formData.surveyCost - formData.deductible;
  }, [formData]);

  const handleSave = () => {
    if (!id) return;
    
    updateCost(id, {
      cargoLoss: formData.cargoLoss,
      salvageCost: formData.salvageCost,
      surveyCost: formData.surveyCost,
      deductible: formData.deductible,
      totalAmount,
      negotiationResult: formData.negotiationResult,
      negotiationHistory,
      status: 'confirmed',
    });
    
    if (caseItem?.status === 'judging') {
      updateCaseStatus(id, 'negotiating');
    }
  };

  const handleSettle = () => {
    if (!id) return;
    handleSave();
    updateCaseStatus(id, 'settled');
    alert('案件已结案！');
  };

  const handleAddNegotiation = () => {
    const record: NegotiationRecord = {
      id: generateId(),
      round: newNegotiation.round,
      amount: newNegotiation.amount,
      party: newNegotiation.party,
      comment: newNegotiation.comment,
      time: formatISO(new Date()),
    };
    
    setNegotiationHistory(prev => [...prev, record]);
    setNewNegotiation(prev => ({
      ...prev,
      round: prev.round + 1,
      amount: 0,
      comment: '',
    }));
    setShowNegotiationModal(false);
  };

  const handleExport = () => {
    if (caseItem) {
      exportCaseDetailsToExcel(caseItem, evidence, communications);
    }
  };

  const handleNext = () => {
    if (!id) return;
    handleSave();
    navigate(`/communication/${id}`);
  };

  if (!caseItem) {
    return <div className="text-center py-16 text-slate-500">案件不存在</div>;
  }

  return (
    <div className="space-y-6">
      <CaseHeader />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">费用核算</h1>
          <p className="text-sm text-slate-500">计算赔付金额、记录协商过程</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleExport} className="btn btn-secondary">
            <Download size={16} />
            导出结案材料
          </button>
          <button onClick={handleNext} className="btn btn-primary">
            下一步：沟通记录
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-6">
              <Calculator size={20} className="text-primary-600" />
              <h2 className="text-lg font-semibold">费用明细</h2>
            </div>
            
            <div className="overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">费用项目</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-slate-600 w-48">金额 (元)</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-slate-600 w-32">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-slate-800">货物损失</p>
                        <p className="text-xs text-slate-500">货物实际损失价值</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <input
                        type="number"
                        value={formData.cargoLoss || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, cargoLoss: Number(e.target.value) }))}
                        className="input-field text-right w-full"
                        placeholder="0"
                      />
                    </td>
                    <td className="py-4 px-4 text-right text-slate-400">
                      <span className="text-emerald-500">+</span>
                    </td>
                  </tr>
                  
                  <tr className="border-b border-slate-100">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-slate-800">施救费用</p>
                        <p className="text-xs text-slate-500">防止损失扩大产生的费用</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <input
                        type="number"
                        value={formData.salvageCost || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, salvageCost: Number(e.target.value) }))}
                        className="input-field text-right w-full"
                        placeholder="0"
                      />
                    </td>
                    <td className="py-4 px-4 text-right text-slate-400">
                      <span className="text-emerald-500">+</span>
                    </td>
                  </tr>
                  
                  <tr className="border-b border-slate-100">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-slate-800">检验费用</p>
                        <p className="text-xs text-slate-500">第三方检验、鉴定费用</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <input
                        type="number"
                        value={formData.surveyCost || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, surveyCost: Number(e.target.value) }))}
                        className="input-field text-right w-full"
                        placeholder="0"
                      />
                    </td>
                    <td className="py-4 px-4 text-right text-slate-400">
                      <span className="text-emerald-500">+</span>
                    </td>
                  </tr>
                  
                  <tr className="border-b border-slate-100 bg-red-50/30">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-slate-800">免赔额</p>
                        <p className="text-xs text-slate-500">按照保险条款约定</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <input
                        type="number"
                        value={formData.deductible || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, deductible: Number(e.target.value) }))}
                        className="input-field text-right w-full"
                        placeholder="0"
                      />
                    </td>
                    <td className="py-4 px-4 text-right text-slate-400">
                      <span className="text-red-500">-</span>
                    </td>
                  </tr>
                  
                  <tr className="bg-primary-50">
                    <td className="py-4 px-4">
                      <p className="font-bold text-slate-800">赔付总额</p>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span className="text-2xl font-bold text-primary-700">
                        {formatCurrency(totalAmount)}
                      </span>
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <FileText size={20} className="text-primary-600" />
                <h2 className="text-lg font-semibold">协商记录</h2>
              </div>
              <button
                onClick={() => setShowNegotiationModal(true)}
                className="btn btn-secondary text-sm"
              >
                <Plus size={14} />
                添加协商记录
              </button>
            </div>
            
            {negotiationHistory.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <AlertCircle size={32} className="mx-auto mb-2 text-slate-300" />
                <p>暂无协商记录</p>
              </div>
            ) : (
              <div className="space-y-3">
                {negotiationHistory.map(record => (
                  <div key={record.id} className="p-4 border border-slate-200 hover:border-primary-300 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-primary-100 text-primary-700 font-bold text-sm">
                          {record.round}
                        </span>
                        <div>
                          <p className="font-medium text-slate-800">
                            {record.party} 报价
                          </p>
                          <p className="text-xs text-slate-500">{formatDate(record.time)}</p>
                        </div>
                      </div>
                      <span className="text-xl font-bold text-primary-700">
                        {formatCurrency(record.amount)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 pl-11">{record.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText size={20} className="text-primary-600" />
              <h2 className="text-lg font-semibold">协商结果</h2>
            </div>
            <textarea
              value={formData.negotiationResult}
              onChange={(e) => setFormData(prev => ({ ...prev, negotiationResult: e.target.value }))}
              rows={3}
              className="input-field"
              placeholder="记录最终协商结果和双方确认意见"
            />
          </div>
          
          <div className="flex justify-end gap-3">
            <button onClick={handleSave} className="btn btn-secondary">
              <Save size={16} />
              保存
            </button>
            <button 
              onClick={handleSettle}
              className="btn btn-primary bg-emerald-600 hover:bg-emerald-500 border-emerald-600"
              disabled={caseItem.status === 'settled' || caseItem.status === 'closed'}
            >
              <CheckCircle2 size={16} />
              结案
            </button>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="card p-6 bg-gradient-to-br from-primary-50 to-white">
            <h3 className="font-semibold mb-4">赔付金额</h3>
            <div className="text-center py-6">
              <p className="text-3xl font-bold text-primary-700 mb-1">
                {formatCurrency(totalAmount)}
              </p>
              <p className="text-sm text-slate-500">建议赔付金额</p>
            </div>
            
            <div className="space-y-2 text-sm border-t border-primary-100 pt-4">
              <div className="flex justify-between">
                <span className="text-slate-500">货物损失</span>
                <span>{formatCurrency(formData.cargoLoss)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">施救费用</span>
                <span>{formatCurrency(formData.salvageCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">检验费用</span>
                <span>{formatCurrency(formData.surveyCost)}</span>
              </div>
              <div className="flex justify-between text-red-500">
                <span>免赔额</span>
                <span>-{formatCurrency(formData.deductible)}</span>
              </div>
            </div>
          </div>
          
          {caseItem.liability && (
            <div className="card p-6">
              <h3 className="font-semibold mb-4">责任认定</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-slate-500 text-xs mb-1">责任方</p>
                  <p className="font-medium">{caseItem.liability.liableParty}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">责任比例</p>
                  <p className="font-medium">{caseItem.liability.liabilityRatio}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">损坏原因</p>
                  <p className="font-medium">{caseItem.liability.damageReason}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {showNegotiationModal && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
          onClick={() => setShowNegotiationModal(false)}
        >
          <div 
            className="bg-white w-full max-w-lg p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-6">添加协商记录</h3>
            
            <div className="space-y-4">
              <div>
                <label className="input-label">协商轮次</label>
                <input
                  type="number"
                  value={newNegotiation.round}
                  onChange={(e) => setNewNegotiation(prev => ({ ...prev, round: Number(e.target.value) }))}
                  className="input-field"
                />
              </div>
              
              <div>
                <label className="input-label">报价方</label>
                <select
                  value={newNegotiation.party}
                  onChange={(e) => setNewNegotiation(prev => ({ ...prev, party: e.target.value }))}
                  className="input-field"
                >
                  <option value="保险方">保险方</option>
                  <option value="货主">货主</option>
                  <option value="承运人">承运人</option>
                </select>
              </div>
              
              <div>
                <label className="input-label">报价金额 (元)</label>
                <input
                  type="number"
                  value={newNegotiation.amount || ''}
                  onChange={(e) => setNewNegotiation(prev => ({ ...prev, amount: Number(e.target.value) }))}
                  className="input-field"
                  placeholder="请输入金额"
                />
              </div>
              
              <div>
                <label className="input-label">协商意见</label>
                <textarea
                  value={newNegotiation.comment}
                  onChange={(e) => setNewNegotiation(prev => ({ ...prev, comment: e.target.value }))}
                  rows={3}
                  className="input-field"
                  placeholder="请输入协商意见"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowNegotiationModal(false)}
                className="btn btn-ghost"
              >
                取消
              </button>
              <button
                onClick={handleAddNegotiation}
                className="btn btn-primary"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
