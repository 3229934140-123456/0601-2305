import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FilePlus2, 
  Camera, 
  Scale, 
  Calculator, 
  MessageSquare, 
  BarChart3,
  Bell,
  User,
  Menu,
  X,
  ChevronDown,
  AlertTriangle
} from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { roleMap } from '@/utils/format';

const navItems = [
  { path: '/', label: '案件列表', icon: LayoutDashboard },
  { path: '/report', label: '新建报案', icon: FilePlus2 },
  { path: '/statistics', label: '结案统计', icon: BarChart3 },
];

const subNavItems = [
  { path: '/evidence', label: '证据中心', icon: Camera, needsCase: true },
  { path: '/liability', label: '责任判定', icon: Scale, needsCase: true },
  { path: '/cost', label: '费用核算', icon: Calculator, needsCase: true },
  { path: '/communication', label: '沟通记录', icon: MessageSquare, needsCase: true },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, getOverdueCases, currentCaseId, setCurrentCaseId } = useCaseStore();
  
  const overdueCases = getOverdueCases();
  const currentRole = roleMap[currentUser.role];
  
  const handleNavClick = (item: typeof navItems[0] | typeof subNavItems[0], e: React.MouseEvent) => {
    if ('needsCase' in item && item.needsCase && !currentCaseId) {
      e.preventDefault();
      alert('请先从案件列表选择一个案件');
      return;
    }
    if ('needsCase' in item && currentCaseId) {
      navigate(`${item.path}/${currentCaseId}`);
    }
  };
  
  const isActiveSubNav = (basePath: string) => {
    return location.pathname.startsWith(basePath);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className={`${sidebarOpen ? 'w-60' : 'w-16'} bg-primary-800 flex flex-col transition-all duration-300 shrink-0`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-primary-700">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-accent-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">CL</span>
              </div>
              <h1 className="text-white font-display text-lg font-semibold">货损理赔</h1>
            </div>
          )}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-primary-700 transition-colors"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        
        <nav className="flex-1 py-4 overflow-y-auto scrollbar-thin">
          <div className="space-y-0.5">
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => item.path === '/' && setCurrentCaseId(null)}
                className={({ isActive }) => 
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <item.icon size={18} strokeWidth={1.8} />
                {sidebarOpen && <span>{item.label}</span>}
              </NavLink>
            ))}
          </div>
          
          {sidebarOpen && (
            <div className="my-4 mx-4 border-t border-primary-700/50" />
          )}
          
          {sidebarOpen && currentCaseId && (
            <div className="px-4 py-2 mb-2">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mb-2">案件详情</p>
              <div className="space-y-0.5">
                {subNavItems.map(item => (
                  <NavLink
                    key={item.path}
                    to={`${item.path}/${currentCaseId}`}
                    onClick={(e) => handleNavClick(item, e)}
                    className={({ isActive }) => 
                      `sidebar-link ${isActive ? 'active' : ''}`
                    }
                  >
                    <item.icon size={18} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </nav>
        
        {sidebarOpen && (
          <div className="p-4 border-t border-primary-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-700 rounded-full flex items-center justify-center">
                <User size={18} className="text-slate-200" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-400 truncate">{currentRole.label}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            {currentCaseId && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-500">当前案件:</span>
                <span className="font-medium text-primary-800">
                  {useCaseStore.getState().getCurrentCase()?.caseNo}
                </span>
                <button 
                  onClick={() => setCurrentCaseId(null)}
                  className="text-slate-400 hover:text-red-500 text-xs"
                >
                  清除
                </button>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {overdueCases.length > 0 && (
              <button 
                onClick={() => navigate('/')}
                className="relative flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 text-sm hover:bg-red-100 transition-colors"
              >
                <AlertTriangle size={16} />
                <span>{overdueCases.length} 个案件逾期</span>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs flex items-center justify-center">
                  {overdueCases.length}
                </span>
              </button>
            )}
            
            <button className="relative p-2 text-slate-500 hover:text-primary-800 hover:bg-slate-100 transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500" />
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <User size={16} className="text-primary-700" />
                </div>
                <span className="text-sm font-medium text-slate-700">{currentUser.name}</span>
                <ChevronDown size={16} className="text-slate-400" />
              </button>
              
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-200 shadow-lg z-50">
                  <div className="py-1">
                    <button 
                      onClick={() => useCaseStore.getState().resetData()}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
                    >
                      重置演示数据
                    </button>
                    <div className="border-t border-slate-200 my-1" />
                    <button className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                      退出登录
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto scrollbar-thin p-6">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
