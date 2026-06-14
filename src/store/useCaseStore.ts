import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { subMonths, formatISO, parseISO, differenceInDays, format } from 'date-fns';
import type { Case, Evidence, Communication, Liability, Cost, CaseFilters, StatisticsData, CaseStatus, DamageType } from '@/types';
import { generateAllMockData, generateMockCases } from '@/utils/mock';
import { generateId, generateCaseNo, isCaseOverdue } from '@/utils/format';

interface StatisticsFilters {
  vesselName?: string;
  port?: string;
  damageType?: DamageType | '';
  startDate?: string;
  endDate?: string;
}

interface CaseState {
  cases: Case[];
  evidenceMap: Record<string, Evidence[]>;
  communicationMap: Record<string, Communication[]>;
  currentCaseId: string | null;
  filters: CaseFilters;
  currentUser: { name: string; role: 'insurance_specialist' };
  
  setCases: (cases: Case[]) => void;
  setCurrentCaseId: (id: string | null) => void;
  getCurrentCase: () => Case | undefined;
  getEvidence: (caseId: string) => Evidence[];
  getCommunications: (caseId: string) => Communication[];
  
  addCase: (caseData: Partial<Case>) => Case;
  updateCase: (id: string, data: Partial<Case>) => void;
  updateCaseStatus: (id: string, status: CaseStatus) => void;
  
  addEvidence: (caseId: string, file: Partial<Evidence>) => void;
  addCommunication: (caseId: string, msg: Partial<Communication>) => void;
  
  updateLiability: (caseId: string, data: Partial<Liability> & { surveyorName?: string }) => void;
  updateCost: (caseId: string, data: Partial<Cost>) => void;
  
  setFilters: (filters: Partial<CaseFilters>) => void;
  resetFilters: () => void;
  getFilteredCases: () => Case[];
  
  getStatistics: () => StatisticsData;
  getFilteredStatistics: (filters: StatisticsFilters) => StatisticsData;
  getOverdueCases: () => Case[];
  
  resetData: () => void;
}

const initialFilters: CaseFilters = {
  keyword: '',
  vesselName: '',
  loadPort: '',
  dischargePort: '',
  status: '',
  damageType: '',
  startDate: '',
  endDate: '',
};

const initialMock = generateAllMockData();

export const useCaseStore = create<CaseState>()(
  persist(
    (set, get) => ({
      cases: initialMock.cases,
      evidenceMap: initialMock.evidenceMap,
      communicationMap: initialMock.commMap,
      currentCaseId: null,
      filters: initialFilters,
      currentUser: { name: '王芳', role: 'insurance_specialist' },

      setCases: (cases) => set({ cases }),
      
      setCurrentCaseId: (id) => set({ currentCaseId: id }),
      
      getCurrentCase: () => {
        const { cases, currentCaseId } = get();
        return cases.find(c => c.id === currentCaseId);
      },
      
      getEvidence: (caseId) => {
        return get().evidenceMap[caseId] || [];
      },
      
      getCommunications: (caseId) => {
        return get().communicationMap[caseId] || [];
      },

      addCase: (caseData) => {
        const newCase: Case = {
          id: generateId(),
          caseNo: generateCaseNo(),
          status: 'pending',
          reporterName: '',
          reporterPhone: '',
          reportTime: formatISO(new Date()),
          vesselName: '',
          voyageNo: '',
          loadPort: '',
          dischargePort: '',
          blNo: '',
          containerNo: '',
          sealNo: '',
          cargoDesc: '',
          damageType: 'damage',
          deadline: formatISO(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
          surveyor: '',
          createdAt: formatISO(new Date()),
          ...caseData,
        };
        set(state => ({
          cases: [newCase, ...state.cases],
          evidenceMap: { ...state.evidenceMap, [newCase.id]: [] },
          communicationMap: {
            ...state.communicationMap,
            [newCase.id]: [{
              id: generateId(),
              caseId: newCase.id,
              sender: '系统',
              role: 'customer_service',
              content: '案件已创建，请补充相关信息并上传证据材料。',
              time: formatISO(new Date()),
            }],
          },
        }));
        return newCase;
      },

      updateCase: (id, data) => {
        set(state => ({
          cases: state.cases.map(c => c.id === id ? { ...c, ...data } : c),
        }));
      },

      updateCaseStatus: (id, status) => {
        get().updateCase(id, { status });
      },

      addEvidence: (caseId, file) => {
        const newEvidence: Evidence = {
          id: generateId(),
          caseId,
          type: 'photo',
          name: '',
          url: '',
          size: 0,
          uploadTime: formatISO(new Date()),
          uploader: get().currentUser.name,
          ...file,
        } as Evidence;
        
        set(state => ({
          evidenceMap: {
            ...state.evidenceMap,
            [caseId]: [...(state.evidenceMap[caseId] || []), newEvidence],
          },
        }));
      },

      addCommunication: (caseId, msg) => {
        const newMsg: Communication = {
          id: generateId(),
          caseId,
          sender: get().currentUser.name,
          role: get().currentUser.role,
          content: '',
          time: formatISO(new Date()),
          ...msg,
        } as Communication;
        
        set(state => ({
          communicationMap: {
            ...state.communicationMap,
            [caseId]: [...(state.communicationMap[caseId] || []), newMsg],
          },
        }));
      },

      updateLiability: (caseId, data) => {
        set(state => ({
          cases: state.cases.map(c => {
            if (c.id !== caseId) return c;
            
            const updatedCase = { ...c };
            const { surveyorName, ...liabilityData } = data;
            
            if (surveyorName) {
              updatedCase.surveyor = surveyorName;
            }
            
            updatedCase.liability = {
              id: generateId(),
              caseId,
              surveyorId: '',
              surveyOpinion: '',
              liableParty: '',
              liabilityRatio: '',
              damageReason: '',
              suggestion: '',
              ...c.liability,
              ...liabilityData,
            } as Liability;
            
            const earlyStatuses: CaseStatus[] = ['pending', 'surveying'];
            if (liabilityData.surveyOpinion && earlyStatuses.includes(c.status)) {
              updatedCase.status = 'judging';
            }
            
            return updatedCase;
          }),
        }));
      },

      updateCost: (caseId, data) => {
        set(state => ({
          cases: state.cases.map(c => 
            c.id === caseId 
              ? { 
                  ...c, 
                  cost: {
                    id: generateId(),
                    caseId,
                    cargoLoss: 0,
                    salvageCost: 0,
                    surveyCost: 0,
                    deductible: 0,
                    totalAmount: 0,
                    negotiationResult: '',
                    status: 'draft',
                    ...c.cost,
                    ...data,
                  } as Cost,
                  status: c.status === 'judging' ? 'negotiating' : c.status,
                } 
              : c
          ),
        }));
      },

      setFilters: (filters) => {
        set(state => ({
          filters: { ...state.filters, ...filters },
        }));
      },

      resetFilters: () => set({ filters: initialFilters }),

      getFilteredCases: () => {
        const { cases, filters } = get();
        return cases.filter(c => {
          if (filters.keyword) {
            const kw = filters.keyword.toLowerCase();
            if (!c.caseNo.toLowerCase().includes(kw) &&
                !c.vesselName.toLowerCase().includes(kw) &&
                !c.containerNo.toLowerCase().includes(kw) &&
                !c.reporterName.toLowerCase().includes(kw)) {
              return false;
            }
          }
          if (filters.vesselName && c.vesselName !== filters.vesselName) return false;
          if (filters.loadPort && c.loadPort !== filters.loadPort) return false;
          if (filters.dischargePort && c.dischargePort !== filters.dischargePort) return false;
          if (filters.status && c.status !== filters.status) return false;
          if (filters.damageType && c.damageType !== filters.damageType) return false;
          if (filters.startDate && parseISO(c.reportTime) < parseISO(filters.startDate)) return false;
          if (filters.endDate && parseISO(c.reportTime) > parseISO(filters.endDate)) return false;
          return true;
        });
      },

      getOverdueCases: () => {
        return get().cases.filter(c => isCaseOverdue(c));
      },

      getStatistics: () => {
        const { cases } = get();
        const now = new Date();
        const sixMonthsAgo = subMonths(now, 6);
        
        const settledCases = cases.filter(c => c.status === 'settled' || c.status === 'closed');
        const pendingCases = cases.filter(c => c.status !== 'settled' && c.status !== 'closed');
        const overdueCases = cases.filter(c => isCaseOverdue(c));
        
        const totalAmount = settledCases.reduce((sum, c) => sum + (c.cost?.totalAmount || 0), 0);
        
        const monthlyAmount: { month: string; amount: number }[] = [];
        for (let i = 5; i >= 0; i--) {
          const monthStart = subMonths(now, i);
          const monthEnd = subMonths(now, i - 1);
          const monthKey = format(monthStart, 'yyyy-MM');
          const monthCases = settledCases.filter(c => {
            const closedDate = parseISO(c.createdAt);
            return closedDate >= monthStart && closedDate < monthEnd;
          });
          const amount = monthCases.reduce((sum, c) => sum + (c.cost?.totalAmount || 0), 0);
          monthlyAmount.push({ month: monthKey, amount });
        }
        
        const damageTypeCounts: Record<DamageType, number> = {
          damage: 0, shortage: 0, wet: 0, contamination: 0, other: 0,
        };
        cases.forEach(c => { damageTypeCounts[c.damageType]++; });
        const damageTypeDistribution = Object.entries(damageTypeCounts)
          .map(([type, count]) => ({ type: type as DamageType, count }));
        
        const portCounts: Record<string, number> = {};
        cases.forEach(c => {
          portCounts[c.dischargePort] = (portCounts[c.dischargePort] || 0) + 1;
        });
        const portDistribution = Object.entries(portCounts)
          .map(([port, count]) => ({ port, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6);
        
        const statusCounts: Record<CaseStatus, number> = {
          pending: 0, surveying: 0, judging: 0, negotiating: 0, settled: 0, closed: 0,
        };
        cases.forEach(c => { statusCounts[c.status]++; });
        const statusDistribution = Object.entries(statusCounts)
          .map(([status, count]) => ({ status: status as CaseStatus, count }));
        
        const processingDays = settledCases.map(c => 
          differenceInDays(parseISO(c.deadline), parseISO(c.createdAt))
        );
        const averageProcessingDays = processingDays.length > 0
          ? Math.round(processingDays.reduce((a, b) => a + b, 0) / processingDays.length)
          : 0;
        
        return {
          totalCases: cases.length,
          settledCases: settledCases.length,
          totalAmount,
          pendingCases: pendingCases.length,
          overdueCases: overdueCases.length,
          monthlyAmount,
          damageTypeDistribution,
          portDistribution,
          statusDistribution,
          averageProcessingDays,
        };
      },

      getFilteredStatistics: (filters) => {
        const { cases } = get();
        const now = new Date();
        
        const filteredCases = cases.filter(c => {
          if (filters.vesselName && c.vesselName !== filters.vesselName) return false;
          if (filters.port && c.loadPort !== filters.port && c.dischargePort !== filters.port) return false;
          if (filters.damageType && c.damageType !== filters.damageType) return false;
          if (filters.startDate && parseISO(c.reportTime) < parseISO(filters.startDate)) return false;
          if (filters.endDate && parseISO(c.reportTime) > parseISO(filters.endDate)) return false;
          return true;
        });
        
        const settledCases = filteredCases.filter(c => c.status === 'settled' || c.status === 'closed');
        const pendingCases = filteredCases.filter(c => c.status !== 'settled' && c.status !== 'closed');
        const overdueCases = filteredCases.filter(c => isCaseOverdue(c));
        
        const totalAmount = settledCases.reduce((sum, c) => sum + (c.cost?.totalAmount || 0), 0);
        
        const monthlyAmount: { month: string; amount: number }[] = [];
        for (let i = 5; i >= 0; i--) {
          const monthStart = subMonths(now, i);
          const monthEnd = subMonths(now, i - 1);
          const monthKey = format(monthStart, 'yyyy-MM');
          const monthCases = settledCases.filter(c => {
            const closedDate = parseISO(c.createdAt);
            return closedDate >= monthStart && closedDate < monthEnd;
          });
          const amount = monthCases.reduce((sum, c) => sum + (c.cost?.totalAmount || 0), 0);
          monthlyAmount.push({ month: monthKey, amount });
        }
        
        const damageTypeCounts: Record<DamageType, number> = {
          damage: 0, shortage: 0, wet: 0, contamination: 0, other: 0,
        };
        filteredCases.forEach(c => { damageTypeCounts[c.damageType]++; });
        const damageTypeDistribution = Object.entries(damageTypeCounts)
          .map(([type, count]) => ({ type: type as DamageType, count }));
        
        const portCounts: Record<string, number> = {};
        filteredCases.forEach(c => {
          portCounts[c.dischargePort] = (portCounts[c.dischargePort] || 0) + 1;
        });
        const portDistribution = Object.entries(portCounts)
          .map(([port, count]) => ({ port, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6);
        
        const statusCounts: Record<CaseStatus, number> = {
          pending: 0, surveying: 0, judging: 0, negotiating: 0, settled: 0, closed: 0,
        };
        filteredCases.forEach(c => { statusCounts[c.status]++; });
        const statusDistribution = Object.entries(statusCounts)
          .map(([status, count]) => ({ status: status as CaseStatus, count }));
        
        const processingDays = settledCases.map(c => 
          differenceInDays(parseISO(c.deadline), parseISO(c.createdAt))
        );
        const averageProcessingDays = processingDays.length > 0
          ? Math.round(processingDays.reduce((a, b) => a + b, 0) / processingDays.length)
          : 0;
        
        return {
          totalCases: filteredCases.length,
          settledCases: settledCases.length,
          totalAmount,
          pendingCases: pendingCases.length,
          overdueCases: overdueCases.length,
          monthlyAmount,
          damageTypeDistribution,
          portDistribution,
          statusDistribution,
          averageProcessingDays,
        };
      },

      resetData: () => {
        const mock = generateAllMockData();
        set({
          cases: mock.cases,
          evidenceMap: mock.evidenceMap,
          communicationMap: mock.commMap,
          currentCaseId: null,
          filters: initialFilters,
        });
      },
    }),
    {
      name: 'cargo-claim-storage',
    }
  )
);
