import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  ArrowLeftRight,
  Settings,
} from 'lucide-react';
import { cn } from '../lib/utils';

const navItems = [
  { path: '/dashboard', label: '数据概览', icon: LayoutDashboard },
  { path: '/assets', label: '资产台账', icon: Package },
  { path: '/inventory', label: '盘点管理', icon: ClipboardList },
  { path: '/borrow', label: '业务操作', icon: ArrowLeftRight },
  { path: '/settings', label: '系统设置', icon: Settings },
];

export default function DesktopSidebar() {
  const location = useLocation();

  return (
    <aside className="hidden md:flex w-64 bg-slate-900 text-slate-100 min-h-screen flex-col">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Package className="w-6 h-6 text-teal-400" />
          后勤资产管理
        </h1>
        <p className="text-slate-400 text-sm mt-1">Logistics Asset System</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-teal-600 text-white shadow-lg shadow-teal-900/50'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-sm font-bold">
            A
          </div>
          <div>
            <p className="text-sm font-medium text-white">管理员</p>
            <p className="text-xs text-slate-400">admin@company.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
