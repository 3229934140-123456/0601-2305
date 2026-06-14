import { CheckCircle2, Clock, FileText, User, MessageSquare } from 'lucide-react';
import { formatDate } from '@/utils/format';

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  time: string;
  user?: string;
  type: 'created' | 'updated' | 'document' | 'message' | 'completed';
}

interface TimelineProps {
  items: TimelineItem[];
}

const iconMap = {
  created: FileText,
  updated: Clock,
  document: FileText,
  message: MessageSquare,
  completed: CheckCircle2,
};

const colorMap = {
  created: 'bg-primary-500 border-primary-500',
  updated: 'bg-sky-500 border-sky-500',
  document: 'bg-violet-500 border-violet-500',
  message: 'bg-amber-500 border-amber-500',
  completed: 'bg-emerald-500 border-emerald-500',
};

export default function Timeline({ items }: TimelineProps) {
  return (
    <div className="relative pl-6">
      <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-slate-200" />
      
      <div className="space-y-6">
        {items.map((item, index) => {
          const Icon = iconMap[item.type];
          const isLast = index === items.length - 1;
          
          return (
            <div key={item.id} className="relative">
              <div className={`
                absolute -left-[22px] w-5 h-5 rounded-full border-2 ${colorMap[item.type]}
                flex items-center justify-center bg-white
              `}>
                <Icon size={12} className="text-white" />
              </div>
              
              <div className={`pb-6 ${isLast ? 'pb-0' : ''}`}>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-sm font-semibold text-slate-800">{item.title}</h4>
                  {item.user && (
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <User size={12} />
                      {item.user}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mb-1">{formatDate(item.time)}</p>
                {item.description && (
                  <p className="text-sm text-slate-600">{item.description}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
