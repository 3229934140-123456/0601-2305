import { addDays, subDays, subMonths, formatISO } from 'date-fns';
import type { Case, Evidence, Communication, Liability, Cost, DamageType, CaseStatus, NegotiationRecord } from '@/types';
import { generateId, generateCaseNo, getPortList, getVesselList, getSurveyorList } from './format';

const ports = getPortList();
const vessels = getVesselList();
const surveyors = getSurveyorList();

const damageTypes: DamageType[] = ['damage', 'shortage', 'wet', 'contamination', 'other'];
const statuses: CaseStatus[] = ['pending', 'surveying', 'judging', 'negotiating', 'settled', 'closed'];

const cargoDescriptions = [
  '电子产品一批，共500箱',
  '服装面料，200卷',
  '机械设备，3件',
  '化工原料，100桶',
  '食品罐头，800箱',
  '家具配件，12托盘',
  '汽车零部件，300箱',
  '医疗器械，5套',
  '日用百货，150箱',
  '建材钢材，20吨',
];

const names = ['张伟', '李娜', '王磊', '刘洋', '陈静', '杨帆', '赵敏', '周涛', '吴芳', '郑明'];

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPhone(): string {
  return '138' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
}

function randomContainerNo(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const prefix = Array.from({ length: 4 }, () => randomPick(letters.split(''))).join('');
  const suffix = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
  return prefix + suffix;
}

export function generateMockCases(count = 18): Case[] {
  const cases: Case[] = [];
  
  for (let i = 0; i < count; i++) {
    const reportDate = subDays(new Date(), Math.floor(Math.random() * 60));
    const deadline = addDays(reportDate, 15 + Math.floor(Math.random() * 20));
    const status = i < count * 0.15 ? 'closed' : 
                   i < count * 0.35 ? 'settled' : 
                   randomPick(statuses.filter(s => s !== 'closed' && s !== 'settled'));
    
    const c: Case = {
      id: generateId(),
      caseNo: generateCaseNo(),
      status,
      reporterName: randomPick(names),
      reporterPhone: randomPhone(),
      reportTime: formatISO(reportDate),
      vesselName: randomPick(vessels),
      voyageNo: `V${2024 + Math.floor(Math.random() * 2)}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      loadPort: randomPick(ports),
      dischargePort: randomPick(ports.filter(p => p !== '')),
      blNo: `BL${Math.floor(Math.random() * 1000000)}`,
      containerNo: randomContainerNo(),
      sealNo: `S${Math.floor(Math.random() * 1000000)}`,
      cargoDesc: randomPick(cargoDescriptions),
      damageType: randomPick(damageTypes),
      deadline: formatISO(deadline),
      surveyor: randomPick(surveyors).name,
      createdAt: formatISO(reportDate),
    };
    
    if (status !== 'pending') {
      c.liability = generateMockLiability(c.id);
    }
    
    if (status === 'negotiating' || status === 'settled' || status === 'closed') {
      c.cost = generateMockCost(c.id, status === 'settled' || status === 'closed');
    }
    
    cases.push(c);
  }
  
  return cases;
}

export function generateMockEvidence(caseId: string): Evidence[] {
  const photos: Evidence[] = [];
  const photoCount = 3 + Math.floor(Math.random() * 5);
  
  for (let i = 0; i < photoCount; i++) {
    photos.push({
      id: generateId(),
      caseId,
      type: 'photo',
      name: `损坏照片_${i + 1}.jpg`,
      url: `https://picsum.photos/seed/${caseId}${i}/400/300`,
      size: 100000 + Math.floor(Math.random() * 2000000),
      uploadTime: formatISO(subDays(new Date(), Math.floor(Math.random() * 10))),
      uploader: randomPick(names),
    });
  }
  
  const docs: Evidence[] = [
    {
      id: generateId(),
      caseId,
      type: 'document',
      name: '提单扫描件.pdf',
      url: '#',
      size: 500000 + Math.floor(Math.random() * 1000000),
      uploadTime: formatISO(subDays(new Date(), Math.floor(Math.random() * 8))),
      uploader: randomPick(names),
    },
    {
      id: generateId(),
      caseId,
      type: 'document',
      name: '装箱单.xlsx',
      url: '#',
      size: 50000 + Math.floor(Math.random() * 200000),
      uploadTime: formatISO(subDays(new Date(), Math.floor(Math.random() * 6))),
      uploader: randomPick(names),
    },
  ];
  
  return [...photos, ...docs];
}

export function generateMockLiability(caseId: string): Liability {
  return {
    id: generateId(),
    caseId,
    surveyorId: randomPick(surveyors).id,
    surveyOpinion: '经现场查勘，发现集装箱右侧侧板有约30cm的凹陷变形，内部货物外包装有明显水渍痕迹。初步判断系运输途中遭遇恶劣天气，海水通过舱盖缝隙渗入所致。',
    liableParty: randomPick(['承运人', '码头', '保险公司', '货主']),
    liabilityRatio: `${60 + Math.floor(Math.random() * 40)}%`,
    damageReason: randomPick(['恶劣天气导致船舱进水', '装卸操作不当造成破损', '集装箱密封不良', '货物本身质量问题', '不明原因']),
    suggestion: '建议赔付金额为货物损失的80%，即人民币80,000元整。',
    confirmTime: formatISO(subDays(new Date(), Math.floor(Math.random() * 5))),
  };
}

export function generateMockCost(caseId: string, confirmed: boolean): Cost {
  const cargoLoss = 50000 + Math.floor(Math.random() * 200000);
  const salvageCost = Math.floor(Math.random() * 20000);
  const surveyCost = 3000 + Math.floor(Math.random() * 5000);
  const deductible = Math.floor(cargoLoss * 0.05);
  const totalAmount = cargoLoss + salvageCost + surveyCost - deductible;
  
  const history: NegotiationRecord[] = [];
  if (confirmed) {
    for (let i = 0; i < 2; i++) {
      history.push({
        id: generateId(),
        round: i + 1,
        amount: Math.floor(totalAmount * (0.7 + i * 0.15)),
        party: i === 0 ? '保险方' : '货主',
        comment: i === 0 ? '初轮报价，考虑免赔额和责任比例' : '同意最终赔付方案',
        time: formatISO(subDays(new Date(), 5 - i * 2)),
      });
    }
  }
  
  return {
    id: generateId(),
    caseId,
    cargoLoss,
    salvageCost,
    surveyCost,
    deductible,
    totalAmount,
    negotiationResult: confirmed ? '双方已确认赔付方案，同意结案' : '正在协商中，待货主确认',
    status: confirmed ? 'approved' : 'draft',
    negotiationHistory: history.length > 0 ? history : undefined,
  };
}

export function generateMockCommunications(caseId: string): Communication[] {
  const messages: Communication[] = [
    {
      id: generateId(),
      caseId,
      sender: '张明',
      role: 'customer_service',
      content: '案件已受理，请上传相关证据材料，包括照片、提单、装箱单等。',
      time: formatISO(subDays(new Date(), 10)),
    },
    {
      id: generateId(),
      caseId,
      sender: '李伟',
      role: 'cargo_owner',
      content: '已上传损坏照片和提单，请查收。货物是电子产品，价值较高，请尽快处理。',
      time: formatISO(subDays(new Date(), 9)),
    },
    {
      id: generateId(),
      caseId,
      sender: '王芳',
      role: 'insurance_specialist',
      content: '证据已收到，已分派查勘员进行现场检验，预计3个工作日内出具查勘报告。',
      time: formatISO(subDays(new Date(), 8)),
    },
    {
      id: generateId(),
      caseId,
      sender: '刘强',
      role: 'customer_service',
      content: '查勘已完成，报告已上传，请相关方查阅。',
      time: formatISO(subDays(new Date(), 5)),
    },
    {
      id: generateId(),
      caseId,
      sender: '李伟',
      role: 'cargo_owner',
      content: '查勘报告已阅，对责任认定无异议，但对赔付金额有异议，认为金额偏低。',
      time: formatISO(subDays(new Date(), 3)),
    },
    {
      id: generateId(),
      caseId,
      sender: '王芳',
      role: 'insurance_specialist',
      content: '收到，我们将重新核算赔付金额，明日给出新的报价。',
      time: formatISO(subDays(new Date(), 2)),
    },
  ];
  
  return messages;
}

export function generateAllMockData() {
  const cases = generateMockCases(18);
  const evidenceMap: Record<string, Evidence[]> = {};
  const commMap: Record<string, Communication[]> = {};
  
  cases.forEach(c => {
    evidenceMap[c.id] = generateMockEvidence(c.id);
    commMap[c.id] = generateMockCommunications(c.id);
  });
  
  return { cases, evidenceMap, commMap };
}

export const sampleImages = {
  cargo: [
    'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1553413077-190dd305871c?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=300&fit=crop',
  ],
  port: [
    'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1494412651409-8963ce7935a7?w=400&h=300&fit=crop',
  ],
};
