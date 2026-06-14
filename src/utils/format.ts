import { format, differenceInDays, parseISO, isBefore } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { CaseStatus, DamageType, UserRole, Case } from '@/types';

export const statusMap: Record<CaseStatus, { label: string; color: string }> = {
  pending: { label: '待处理', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  surveying: { label: '查勘中', color: 'bg-sky-100 text-sky-700 border-sky-200' },
  judging: { label: '责任判定中', color: 'bg-violet-100 text-violet-700 border-violet-200' },
  negotiating: { label: '协商中', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  settled: { label: '已结案', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  closed: { label: '已关闭', color: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const damageTypeMap: Record<DamageType, { label: string; icon: string }> = {
  damage: { label: '破损', icon: 'crack' },
  shortage: { label: '短少', icon: 'minus' },
  wet: { label: '湿损', icon: 'droplet' },
  contamination: { label: '污染', icon: 'biohazard' },
  other: { label: '其他', icon: 'help-circle' },
};

export const roleMap: Record<UserRole, { label: string; color: string }> = {
  customer_service: { label: '航运客服', color: 'bg-sky-100 text-sky-700' },
  cargo_owner: { label: '货主', color: 'bg-emerald-100 text-emerald-700' },
  insurance_specialist: { label: '保险专员', color: 'bg-violet-100 text-violet-700' },
};

export function formatDate(dateStr: string, pattern = 'yyyy-MM-dd HH:mm'): string {
  try {
    return format(parseISO(dateStr), pattern, { locale: zhCN });
  } catch {
    return dateStr;
  }
}

export function formatShortDate(dateStr: string): string {
  return formatDate(dateStr, 'MM-dd HH:mm');
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function getDaysRemaining(deadline: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadlineDate = parseISO(deadline);
  deadlineDate.setHours(0, 0, 0, 0);
  return differenceInDays(deadlineDate, today);
}

export function isOverdue(deadline: string): boolean {
  return isBefore(parseISO(deadline), new Date());
}

export function getDeadlineStatus(deadline: string): {
  status: 'normal' | 'warning' | 'overdue';
  label: string;
  color: string;
} {
  const days = getDaysRemaining(deadline);
  const overdue = isOverdue(deadline);
  
  if (overdue) {
    return { status: 'overdue', label: `已逾期 ${Math.abs(days)} 天`, color: 'text-red-600 bg-red-50' };
  }
  if (days <= 3) {
    return { status: 'warning', label: `剩余 ${days} 天`, color: 'text-amber-600 bg-amber-50' };
  }
  return { status: 'normal', label: `剩余 ${days} 天`, color: 'text-slate-600' };
}

export function generateCaseNo(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `CL${year}${month}${random}`;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function getPortList(): string[] {
  return ['上海', '宁波', '深圳', '广州', '青岛', '天津', '厦门', '大连', '连云港', '苏州'];
}

export function getVesselList(): string[] {
  return ['中远之星', '中海太平洋', '东方海外', '马士基号', '达飞泰特斯', '地中海航运', '赫伯罗特', '阳明海运', '长荣海运', '现代商船'];
}

export function getSurveyorList(): { id: string; name: string }[] {
  return [
    { id: 's1', name: '张明' },
    { id: 's2', name: '李伟' },
    { id: 's3', name: '王芳' },
    { id: 's4', name: '刘强' },
    { id: 's5', name: '陈静' },
  ];
}

export function isCaseOverdue(caseItem: Case): boolean {
  return isOverdue(caseItem.deadline) && caseItem.status !== 'settled' && caseItem.status !== 'closed';
}
