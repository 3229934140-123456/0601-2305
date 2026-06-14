import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Send, 
  Paperclip, 
  AtSign,
  User,
  Download,
  ArrowRight,
  MessageSquare
} from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import CaseHeader from '@/components/CaseHeader';
import { formatDate, roleMap, generateId } from '@/utils/format';
import { exportCaseDetailsToExcel } from '@/utils/export';
import { formatISO } from 'date-fns';

export default function Communication() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cases, getCommunications, getEvidence, addCommunication, currentUser } = useCaseStore();
  
  const caseItem = cases.find(c => c.id === id);
  const communications = id ? getCommunications(id) : [];
  const evidence = id ? getEvidence(id) : [];
  
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [communications]);

  const handleSend = () => {
    if (!id || !message.trim()) return;
    
    addCommunication(id, {
      id: generateId(),
      caseId: id,
      sender: currentUser.name,
      role: currentUser.role,
      content: message.trim(),
      time: formatISO(new Date()),
    });
    
    setMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleExport = () => {
    if (caseItem) {
      exportCaseDetailsToExcel(caseItem, evidence, communications);
    }
  };

  const handleNext = () => {
    navigate('/statistics');
  };

  if (!caseItem) {
    return <div className="text-center py-16 text-slate-500">案件不存在</div>;
  }

  const isOwnMessage = (sender: string) => sender === currentUser.name;

  return (
    <div className="space-y-6">
      <CaseHeader />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold font-display">沟通记录</h1>
          <span className="text-sm text-slate-500">
            共 {communications.length} 条消息
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleExport} className="btn btn-secondary">
            <Download size={16} />
            导出结案材料
          </button>
          <button onClick={handleNext} className="btn btn-primary">
            查看统计
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
      
      <div className="card overflow-hidden" style={{ height: 'calc(100vh - 400px)' }}>
        <div className="flex h-full">
          <div className="hidden md:flex md:w-64 bg-slate-50 border-r border-slate-200 flex-col">
            <div className="p-4 border-b border-slate-200">
              <h3 className="font-semibold text-slate-800">参与方</h3>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3 p-2 bg-white border border-slate-200">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <User size={14} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{caseItem.reporterName}</p>
                  <p className="text-xs text-slate-500">货主</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-2 bg-white border border-slate-200">
                <div className="w-8 h-8 bg-sky-100 rounded-full flex items-center justify-center">
                  <User size={14} className="text-sky-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{currentUser.name}</p>
                  <p className="text-xs text-slate-500">{roleMap[currentUser.role].label}</p>
                </div>
              </div>
              
              {caseItem.surveyor && (
                <div className="flex items-center gap-3 p-2 bg-white border border-slate-200">
                  <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center">
                    <User size={14} className="text-violet-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{caseItem.surveyor}</p>
                    <p className="text-xs text-slate-500">查勘员</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
              {communications.map((comm, index) => {
                const isOwn = isOwnMessage(comm.sender);
                const showDate = index === 0 || 
                  formatDate(communications[index - 1].time, 'yyyy-MM-dd') !== formatDate(comm.time, 'yyyy-MM-dd');
                
                return (
                  <div key={comm.id}>
                    {showDate && (
                      <div className="flex justify-center my-4">
                        <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1">
                          {formatDate(comm.time, 'yyyy年MM月dd日')}
                        </span>
                      </div>
                    )}
                    
                    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] ${isOwn ? 'order-2' : 'order-1'}`}>
                        <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'justify-end' : ''}`}>
                          <span className={`text-xs font-medium ${
                            comm.role === 'cargo_owner' ? 'text-emerald-600' :
                            comm.role === 'insurance_specialist' ? 'text-violet-600' : 'text-sky-600'
                          }`}>
                            {comm.sender}
                          </span>
                          <span className="text-xs text-slate-400">
                            {formatDate(comm.time, 'HH:mm')}
                          </span>
                        </div>
                        
                        <div 
                          className={`p-3 ${
                            isOwn 
                              ? 'bg-primary-600 text-white' 
                              : 'bg-white border border-slate-200 text-slate-800'
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{comm.content}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            
            <div className="border-t border-slate-200 p-4">
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="输入消息，按 Enter 发送，Shift+Enter 换行..."
                    rows={2}
                    className="input-field resize-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-slate-400 hover:text-primary-600 hover:bg-slate-100 transition-colors">
                    <Paperclip size={18} />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-primary-600 hover:bg-slate-100 transition-colors">
                    <AtSign size={18} />
                  </button>
                  <button
                    onClick={handleSend}
                    disabled={!message.trim()}
                    className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send size={16} />
                    发送
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
