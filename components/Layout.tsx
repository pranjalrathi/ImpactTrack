import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Upload, FilePlus, LayoutDashboard } from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path 
      ? "bg-blue-600 text-white" 
      : "text-slate-300 hover:bg-slate-800 hover:text-white";
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <BarChart3 size={24} className="text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">ImpactTrack</h1>
          </div>
        </div>
        
        <nav className="p-4 space-y-2">
          <Link to="/" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/')}`}>
             <LayoutDashboard size={20} />
             <span className="font-medium">Dashboard</span>
          </Link>
          
          <div className="pt-4 pb-2 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Reporting
          </div>

          <Link to="/submit" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/submit')}`}>
             <FilePlus size={20} />
             <span className="font-medium">Single Report</span>
          </Link>

          <Link to="/bulk" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/bulk')}`}>
             <Upload size={20} />
             <span className="font-medium">Bulk Upload</span>
          </Link>
        </nav>

        <div className="mt-auto p-6 border-t border-slate-800">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-300">
                AD
              </div>
              <div>
                <p className="text-sm font-medium">Admin User</p>
                <p className="text-xs text-slate-400">admin@ngo.org</p>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto h-screen">
        <div className="p-8 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;