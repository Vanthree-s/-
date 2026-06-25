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

export default function Sidebar() {
  const location = useLocation();

  return (
    <>
      {/* 移动端底部 Tab 导航 */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-lg md:hidden">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 px-3 py-2 rounded-lg transition-all duration-200 min-w-[60px]',
                  isActive
                    ? 'text-teal-600'
                    : 'text-slate-400 hover:text-slate-600'
                )}
              >
                <Icon className={cn('w-5 h-5 transition-transform duration-200', isActive && 'scale-110')} />
                <span className={cn('text-xs font-medium', isActive && 'font-semibold')}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute bottom-1 w-1 h-1 rounded-full bg-teal-600" />
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* 移动端顶部导航栏 */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-slate-900 text-slate-100 h-14 flex items-center px-4 shadow-md">
        <Package className="w-6 h-6 text-teal-400 mr-2" />
        <div>
          <h1 className="text-base font-bold text-white leading-tight">后勤资产管理</h1>
          <p className="text-xs text-slate-400">Logistics Asset System</p>
        </div>
      </header>

      {/* 占位元素 - 移动端 */}
      <div className="md:hidden h-14" />
      <div className="md:hidden h-16" />

      {/* 桌面端左侧导航（保持原有样式） */}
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
    </>
  );
}
