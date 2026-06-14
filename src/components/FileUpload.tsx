import { useState, useRef } from 'react';
import { Upload, X, FileImage, FileText, CheckCircle2, Loader2 } from 'lucide-react';
import type { EvidenceType } from '@/types';
import { formatFileSize } from '@/utils/format';

interface FileUploadProps {
  onUpload: (files: File[]) => void;
  accept?: string;
  maxFiles?: number;
  type?: EvidenceType;
  className?: string;
}

interface UploadingFile {
  file: File;
  progress: number;
  id: string;
}

export default function FileUpload({ 
  onUpload, 
  accept = 'image/*,.pdf,.doc,.docx,.xls,.xlsx', 
  maxFiles = 10,
  className = ''
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = async (files: File[]) => {
    const validFiles = files.slice(0, maxFiles - uploadingFiles.length);
    
    const newUploadingFiles: UploadingFile[] = validFiles.map(file => ({
      file,
      progress: 0,
      id: Math.random().toString(36).substring(2),
    }));
    
    setUploadingFiles(prev => [...prev, ...newUploadingFiles]);
    
    for (const uf of newUploadingFiles) {
      for (let i = 0; i <= 100; i += 20) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setUploadingFiles(prev => 
          prev.map(f => f.id === uf.id ? { ...f, progress: i } : f)
        );
      }
    }
    
    onUpload(validFiles);
    
    setTimeout(() => {
      setUploadingFiles(prev => 
        prev.filter(f => !newUploadingFiles.find(nf => nf.id === f.id))
      );
    }, 1000);
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return FileImage;
    return FileText;
  };

  return (
    <div className={className}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-200
          ${isDragging 
            ? 'border-primary-500 bg-primary-50' 
            : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
        <Upload size={32} className="mx-auto mb-3 text-slate-400" />
        <p className="text-sm font-medium text-slate-700 mb-1">
          点击或拖拽文件到此处上传
        </p>
        <p className="text-xs text-slate-500">
          支持 JPG、PNG、PDF、Word、Excel 格式，最多 {maxFiles} 个文件
        </p>
      </div>
      
      {uploadingFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          {uploadingFiles.map(uf => {
            const Icon = getFileIcon(uf.file.type);
            return (
              <div 
                key={uf.id}
                className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200"
              >
                <Icon size={20} className="text-slate-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{uf.file.name}</p>
                  <p className="text-xs text-slate-500">{formatFileSize(uf.file.size)}</p>
                  <div className="mt-1 h-1 bg-slate-200 overflow-hidden">
                    <div 
                      className="h-full bg-primary-500 transition-all duration-300"
                      style={{ width: `${uf.progress}%` }}
                    />
                  </div>
                </div>
                <div className="shrink-0">
                  {uf.progress === 100 ? (
                    <CheckCircle2 size={20} className="text-emerald-500" />
                  ) : uf.progress > 0 ? (
                    <Loader2 size={20} className="text-primary-500 animate-spin" />
                  ) : (
                    <X size={20} className="text-slate-400 hover:text-red-500 cursor-pointer" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
