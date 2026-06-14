import * as XLSX from 'xlsx';
import type { Case, Evidence, Communication } from '@/types';
import { statusMap, damageTypeMap, roleMap, formatDate, formatCurrency, formatFileSize } from './format';

export function exportCasesToExcel(cases: Case[], filename = '案件列表.xlsx') {
  const data = cases.map(c => ({
    '案件编号': c.caseNo,
    '案件状态': statusMap[c.status]?.label || c.status,
    '报案人': c.reporterName,
    '联系电话': c.reporterPhone,
    '报案时间': formatDate(c.reportTime),
    '船名': c.vesselName,
    '航次号': c.voyageNo,
    '装货港': c.loadPort,
    '卸货港': c.dischargePort,
    '提单号': c.blNo,
    '箱号': c.containerNo,
    '货物描述': c.cargoDesc,
    '损坏类型': damageTypeMap[c.damageType]?.label || c.damageType,
    '处理时限': formatDate(c.deadline, 'yyyy-MM-dd'),
    '查勘人': c.surveyor,
    '赔付金额': c.cost ? formatCurrency(c.cost.totalAmount) : '-',
  }));
  
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '案件列表');
  
  worksheet['!cols'] = [
    { wch: 18 }, { wch: 12 }, { wch: 10 }, { wch: 14 },
    { wch: 18 }, { wch: 14 }, { wch: 10 }, { wch: 10 },
    { wch: 10 }, { wch: 14 }, { wch: 18 }, { wch: 20 },
    { wch: 10 }, { wch: 12 }, { wch: 10 }, { wch: 14 },
  ];
  
  XLSX.writeFile(workbook, filename);
}

export function exportCaseDetailsToExcel(
  caseItem: Case, 
  evidenceList: Evidence[],
  communicationList: Communication[],
  filename?: string
) {
  const workbook = XLSX.utils.book_new();
  
  const basicInfoData = {
    '案件编号': caseItem.caseNo,
    '案件状态': statusMap[caseItem.status]?.label || caseItem.status,
    '报案人': caseItem.reporterName,
    '联系电话': caseItem.reporterPhone,
    '报案时间': formatDate(caseItem.reportTime),
    '船名': caseItem.vesselName,
    '航次号': caseItem.voyageNo,
    '装货港': caseItem.loadPort,
    '卸货港': caseItem.dischargePort,
    '提单号': caseItem.blNo,
    '箱号': caseItem.containerNo,
    '铅封号': caseItem.sealNo,
    '货物描述': caseItem.cargoDesc,
    '损坏类型': damageTypeMap[caseItem.damageType]?.label || caseItem.damageType,
    '处理时限': formatDate(caseItem.deadline, 'yyyy-MM-dd'),
    '查勘人': caseItem.surveyor || '-',
  };
  
  const basicInfoSheet = XLSX.utils.json_to_sheet([basicInfoData], { header: Object.keys(basicInfoData) });
  basicInfoSheet['!cols'] = [{ wch: 15 }, { wch: 40 }];
  XLSX.utils.book_append_sheet(workbook, basicInfoSheet, '案件基本信息');
  
  if (evidenceList.length > 0) {
    const evidenceData = evidenceList.map((e, idx) => ({
      '序号': idx + 1,
      '文件名称': e.name,
      '类型': e.type === 'photo' ? '照片' : '单证',
      '文件大小': formatFileSize(e.size),
      '上传时间': formatDate(e.uploadTime),
      '上传人': e.uploader,
    }));
    const evidenceSheet = XLSX.utils.json_to_sheet(evidenceData);
    evidenceSheet['!cols'] = [
      { wch: 8 }, { wch: 30 }, { wch: 10 }, 
      { wch: 12 }, { wch: 20 }, { wch: 12 }
    ];
    XLSX.utils.book_append_sheet(workbook, evidenceSheet, '证据清单');
  }
  
  if (caseItem.liability) {
    const liabilityData = [{
      '查勘人': caseItem.surveyor || '-',
      '查勘意见': caseItem.liability.surveyOpinion,
      '责任方': caseItem.liability.liableParty,
      '责任比例': caseItem.liability.liabilityRatio,
      '损坏原因': caseItem.liability.damageReason,
      '赔付建议': caseItem.liability.suggestion,
      '确认时间': caseItem.liability.confirmTime ? formatDate(caseItem.liability.confirmTime) : '-',
    }];
    const liabilitySheet = XLSX.utils.json_to_sheet(liabilityData);
    liabilitySheet['!cols'] = [
      { wch: 12 }, { wch: 50 }, { wch: 12 },
      { wch: 12 }, { wch: 20 }, { wch: 40 }, { wch: 20 }
    ];
    XLSX.utils.book_append_sheet(workbook, liabilitySheet, '责任判定');
  }
  
  if (caseItem.cost) {
    const costData = [{
      '货物损失': formatCurrency(caseItem.cost.cargoLoss),
      '施救费用': formatCurrency(caseItem.cost.salvageCost),
      '检验费用': formatCurrency(caseItem.cost.surveyCost),
      '免赔额': formatCurrency(caseItem.cost.deductible),
      '赔付总额': formatCurrency(caseItem.cost.totalAmount),
    }];
    const costSheet = XLSX.utils.json_to_sheet(costData);
    costSheet['!cols'] = [{ wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(workbook, costSheet, '费用明细');
    
    const negotiationData = [{
      '协商结果': caseItem.cost.negotiationResult || '-',
      '核算状态': caseItem.cost.status === 'approved' ? '已审批' : caseItem.cost.status === 'confirmed' ? '已确认' : '草稿',
    }];
    const negotiationSheet = XLSX.utils.json_to_sheet(negotiationData);
    negotiationSheet['!cols'] = [{ wch: 60 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(workbook, negotiationSheet, '协商记录');
  }
  
  if (communicationList.length > 0) {
    const commData = communicationList.map((c, idx) => ({
      '序号': idx + 1,
      '发送时间': formatDate(c.time),
      '发送人': c.sender,
      '角色': roleMap[c.role]?.label || c.role,
      '消息内容': c.content,
      '附件': c.attachment || '-',
    }));
    const commSheet = XLSX.utils.json_to_sheet(commData);
    commSheet['!cols'] = [
      { wch: 8 }, { wch: 20 }, { wch: 12 },
      { wch: 12 }, { wch: 60 }, { wch: 20 }
    ];
    XLSX.utils.book_append_sheet(workbook, commSheet, '沟通记录');
  }
  
  XLSX.writeFile(workbook, filename || `结案材料_${caseItem.caseNo}.xlsx`);
}
