export type CaseStatus = 'pending' | 'surveying' | 'judging' | 'negotiating' | 'settled' | 'closed';

export type DamageType = 'damage' | 'shortage' | 'wet' | 'contamination' | 'other';

export type UserRole = 'customer_service' | 'cargo_owner' | 'insurance_specialist';

export type EvidenceType = 'photo' | 'document';

export interface Case {
  id: string;
  caseNo: string;
  status: CaseStatus;
  reporterName: string;
  reporterPhone: string;
  reportTime: string;
  vesselName: string;
  voyageNo: string;
  loadPort: string;
  dischargePort: string;
  blNo: string;
  containerNo: string;
  sealNo: string;
  cargoDesc: string;
  damageType: DamageType;
  deadline: string;
  surveyor: string;
  createdAt: string;
  liability?: Liability;
  cost?: Cost;
}

export interface Evidence {
  id: string;
  caseId: string;
  type: EvidenceType;
  name: string;
  url: string;
  size: number;
  uploadTime: string;
  uploader: string;
}

export interface Liability {
  id: string;
  caseId: string;
  surveyorId: string;
  surveyOpinion: string;
  liableParty: string;
  liabilityRatio: string;
  damageReason: string;
  suggestion: string;
  confirmTime?: string;
}

export interface Cost {
  id: string;
  caseId: string;
  cargoLoss: number;
  salvageCost: number;
  surveyCost: number;
  deductible: number;
  totalAmount: number;
  negotiationResult: string;
  status: 'draft' | 'confirmed' | 'approved';
  negotiationHistory?: NegotiationRecord[];
}

export interface NegotiationRecord {
  id: string;
  round: number;
  amount: number;
  party: string;
  comment: string;
  time: string;
}

export interface Communication {
  id: string;
  caseId: string;
  sender: string;
  role: UserRole;
  content: string;
  time: string;
  attachment?: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
}

export interface CaseFilters {
  keyword: string;
  vesselName: string;
  loadPort: string;
  dischargePort: string;
  status: CaseStatus | '';
  damageType: DamageType | '';
  startDate: string;
  endDate: string;
}

export interface StatisticsData {
  totalCases: number;
  settledCases: number;
  totalAmount: number;
  pendingCases: number;
  overdueCases: number;
  monthlyAmount: { month: string; amount: number }[];
  damageTypeDistribution: { type: DamageType; count: number }[];
  portDistribution: { port: string; count: number }[];
  statusDistribution: { status: CaseStatus; count: number }[];
  averageProcessingDays: number;
}
