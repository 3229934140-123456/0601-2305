import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Camera, 
  FileText, 
  Download, 
  Trash2, 
  Eye,
  Plus,
  Search,
  Filter,
  X,
  Image as ImageIcon,
  File,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import CaseHeader from '@/components/CaseHeader';
import FileUpload from '@/components/FileUpload';
import EmptyState from '@/components/EmptyState';
import type { EvidenceType } from '@/types';
import { formatDate, formatFileSize, generateId } from '@/utils/format';
import { formatISO } from 'date-fns';

export default function Evidence() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    getEvidence, 
    addEvidence, 
    currentUser,
    cases,
    updateCaseStatus
  } = useCaseStore();
  
  const [activeTab, setActiveTab] = useState<'all' | EvidenceType>('all');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const caseItem = cases.find(c => c.id === id);
  const evidence = id ? getEvidence(id) : [];
  
  const filteredEvidence = evidence.filter(e => {
    if (activeTab !== 'all' && e.type !== activeTab) return false;
    if (searchTerm && !e.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });
  
  const photos = evidence.filter(e => e.type === 'photo');
  const documents = evidence.filter(e => e.type === 'document');

  const handleUpload = (files: File[]) => {
    if (!id) return;
    
    files.forEach(file => {
      const isImage = file.type.startsWith('image/');
      const reader = new FileReader();
      
      reader.onload = (e) => {
        addEvidence(id, {
          id: generateId(),
          caseId: id,
          type: isImage ? 'photo' : 'document',
          name: file.name,
          url: e.target?.result as string,
          size: file.size,
          uploadTime: formatISO(new Date()),
          uploader: currentUser.name,
        });
      };
      
      reader.readAsDataURL(file);
    });
    
    if (caseItem?.status === 'pending') {
      updateCaseStatus(id, 'surveying');
    }
  };

  const handleNext = () => {
    if (!id) return;
    navigate(`/liability/${id}`);
  };

  return (
    <div className="space-y-6">
      <CaseHeader />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold font-display">证据中心</h1>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <Camera size={14} />
              {photos.length} 张照片
            </span>
            <span className="flex items-center gap-1">
              <FileText size={14} />
              {documents.length} 份单证
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={handleNext} className="btn btn-primary">
            下一步：责任判定
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
      
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-4">上传证据材料</h3>
        <FileUpload onUpload={handleUpload} maxFiles={20} />
      </div>
      
      <div className="card">
        <div className="p-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {(['all', 'photo', 'document'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`
                    px-4 py-2 text-sm font-medium transition-colors
                    ${activeTab === tab 
                      ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600' 
                      : 'text-slate-500 hover:text-slate-700'
                    }
                  `}
                >
                  {tab === 'all' ? '全部' : tab === 'photo' ? `照片 (${photos.length})` : `单证 (${documents.length})`}
                </button>
              ))}
            </div>
            
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="搜索文件名..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-9 w-64"
              />
            </div>
          </div>
        </div>
        
        <div className="p-4">
          {filteredEvidence.length === 0 ? (
            <EmptyState
              icon={activeTab === 'photo' ? Camera : FileText}
              title={activeTab === 'all' ? '暂无证据材料' : activeTab === 'photo' ? '暂无照片' : '暂无单证'}
              description="请上传相关证据材料，包括损坏照片、提单、装箱单等"
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {filteredEvidence.map(item => (
                <div 
                  key={item.id}
                  className="group card overflow-hidden card-hover"
                >
                  <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                    {item.type === 'photo' ? (
                      <img 
                        src={item.url} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onClick={() => setPreviewUrl(item.url)}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <File size={48} className="text-slate-300" />
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      {item.type === 'photo' && (
                        <button
                          onClick={() => setPreviewUrl(item.url)}
                          className="p-2 bg-white rounded-full hover:bg-slate-100 transition-colors"
                        >
                          <Eye size={18} />
                        </button>
                      )}
                      <a
                        href={item.url}
                        download={item.name}
                        className="p-2 bg-white rounded-full hover:bg-slate-100 transition-colors"
                      >
                        <Download size={18} />
                      </a>
                      <button className="p-2 bg-white rounded-full hover:bg-red-100 hover:text-red-500 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-3">
                    <p className="text-sm font-medium text-slate-800 truncate" title={item.name}>
                      {item.name}
                    </p>
                    <div className="flex items-center justify-between mt-1 text-xs text-slate-500">
                      <span>{formatFileSize(item.size)}</span>
                      <span>{formatDate(item.uploadTime, 'MM-dd')}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">上传者: {item.uploader}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {previewUrl && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-8"
          onClick={() => setPreviewUrl(null)}
        >
          <button 
            className="absolute top-4 right-4 p-2 text-white hover:bg-white/10 transition-colors"
            onClick={() => setPreviewUrl(null)}
          >
            <X size={24} />
          </button>
          <img 
            src={previewUrl} 
            alt="Preview"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
