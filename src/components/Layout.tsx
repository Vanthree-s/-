import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';
import DesktopSidebar from './DesktopSidebar';

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <DesktopSidebar />

      <main className="flex-1 min-h-screen">
        {/* 移动端顶部导航 */}
        <header className="md:hidden sticky top-0 z-40 bg-slate-900 text-white px-4 py-3 shadow-md">
          <h1 className="text-base font-bold">后勤资产管理</h1>
        </header>

        {/* 页面内容 - 底部留足空间给导航栏 */}
        <div className="p-4 md:p-6 pb-24 md:pb-6">
          <Outlet />
        </div>

        {/* 移动端底部导航 */}
        <div className="md:hidden">
          <BottomNav />
        </div>
      </main>
    </div>
  );
}
