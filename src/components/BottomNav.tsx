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
  { path: '/dashboard', label: '概览', icon: LayoutDashboard },
  { path: '/assets', label: '资产', icon: Package },
  { path: '/inventory', label: '盘点', icon: ClipboardList },
  { path: '/borrow', label: '业务', icon: ArrowLeftRight },
  { path: '/settings', label: '设置', icon: Settings },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 transition-all duration-200',
                isActive
                  ? 'text-teal-600'
                  : 'text-slate-400'
              )}
            >
              <Icon className={cn('w-5 h-5 transition-transform duration-200', isActive && 'scale-110')} />
              <span className={cn('text-xs font-medium whitespace-nowrap', isActive && 'font-semibold')}>
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
