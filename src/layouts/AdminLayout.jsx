import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Ticket,
  Star,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search
} from 'lucide-react';
import { useAuth } from '../contexts/useAuth';
import { notificationApi } from '../api';

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, loading, logout } = useAuth();
  const location = useLocation();

  // Thông báo cho admin
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  useEffect(() => {
    if (!user?.username) return;
    notificationApi.getAll(user.username)
      .then((res) => setNotifs(Array.isArray(res.data) ? res.data : []))
      .catch(() => setNotifs([]));
  }, [user?.username]);
  const unread = notifs.filter((n) => !n.isRead).length;
  const markAllRead = async () => {
    try {
      await notificationApi.markAllAsRead(user.username);
      setNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (_) { /* ignore */ }
  };

  // Chỉ ADMIN mới vào được khu vực /admin
  if (loading) return null;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (user.role !== 'ROLE_ADMIN') return <Navigate to="/" replace />;

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/products', icon: Package, label: 'Products' },
    { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
    { path: '/admin/users', icon: Users, label: 'Users' },
    { path: '/admin/vouchers', icon: Ticket, label: 'Vouchers' },
    { path: '/admin/reviews', icon: Star, label: 'Reviews' },
    { path: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white flex overflow-hidden">
      
      {/* Sidebar */}
      <aside className={`fixed md:relative z-50 h-full bg-[#131314] border-r border-white/5 transition-all duration-300 ${isSidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full md:w-20 md:translate-x-0'}`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/5">
          <Link to="/admin" className={`font-semibold text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] to-[#00bfa5] ${!isSidebarOpen && 'md:hidden'}`}>
            ASTAR<span className="text-white">ADMIN</span>
          </Link>
          <button className="md:hidden text-white/50 hover:text-white" onClick={() => setIsSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-4rem)] custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link 
                key={item.path} 
                to={item.path}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl border transition-colors ${isActive ? 'bg-[#00e5ff]/10 text-[#00e5ff] border-[#00e5ff]/20' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'}`}
                title={!isSidebarOpen ? item.label : undefined}
              >
                <item.icon size={20} className={isActive ? 'text-[#00e5ff]' : ''} />
                <span className={`font-medium ${!isSidebarOpen && 'md:hidden'}`}>{item.label}</span>
              </Link>
            )
          })}

          <div className="pt-8 mt-8 border-t border-white/5 flex flex-col gap-2">
            <Link to="/" className="flex items-center gap-3 px-3 py-3 rounded-xl border border-transparent text-[#00e5ff]/80 hover:bg-[#00e5ff]/10 hover:text-[#00e5ff] transition-colors">
              <LogOut size={20} className="rotate-180" />
              <span className={`font-medium ${!isSidebarOpen && 'md:hidden'}`}>Back to Store</span>
            </Link>
            <button onClick={async () => { await logout(); window.location.href = '/login'; }} className="w-full text-left flex items-center gap-3 px-3 py-3 rounded-xl border border-transparent text-red-400 hover:bg-red-400/10 transition-colors cursor-pointer">
              <LogOut size={20} />
              <span className={`font-medium ${!isSidebarOpen && 'md:hidden'}`}>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 bg-[#131314]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 lg:px-8 z-40 sticky top-0">
          <div className="flex items-center gap-4">
            <button className="text-white/60 hover:text-white transition-colors" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              <Menu size={24} />
            </button>
            <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-full px-4 py-2 w-64 focus-within:border-[#00e5ff]/50 transition-colors">
              <Search size={16} className="text-white/40 mr-2" />
              <input type="text" placeholder="Search Command Center..." className="bg-transparent border-none outline-none text-sm w-full text-white placeholder-white/30" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button onClick={() => setNotifOpen((o) => !o)} className="relative p-2 text-white/60 hover:text-white transition-colors">
                <Bell size={20} />
                {unread > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center">{unread}</span>
                )}
              </button>
              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-[#131314] border border-white/10 rounded-xl shadow-2xl z-50 max-h-[26rem] overflow-y-auto custom-scrollbar">
                    <div className="flex items-center justify-between p-3 border-b border-white/5 sticky top-0 bg-[#131314]">
                      <span className="text-white font-semibold text-sm">Notifications</span>
                      {unread > 0 && (
                        <button onClick={markAllRead} className="text-xs text-[#00e5ff] hover:underline">Mark all read</button>
                      )}
                    </div>
                    {notifs.length === 0 ? (
                      <p className="text-white/40 text-sm text-center py-10">No notifications</p>
                    ) : (
                      notifs.map((n) => (
                        <div key={n.id} className={`p-3 border-b border-white/5 ${n.isRead ? 'opacity-60' : ''}`}>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-white text-sm font-medium">{n.title}</span>
                            {!n.isRead && <span className="w-2 h-2 bg-[#00e5ff] rounded-full shrink-0 mt-1.5" />}
                          </div>
                          {n.content && <p className="text-white/60 text-xs mt-1 leading-relaxed">{n.content}</p>}
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
            <Link to="/admin/profile" className="flex items-center gap-3 pl-4 border-l border-white/10 hover:bg-white/5 p-1 rounded-xl transition-colors cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#00e5ff] to-[#00bfa5] flex items-center justify-center font-semibold text-black text-sm overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user?.fullName ? user.fullName.charAt(0).toUpperCase() : (user?.username ? user.username.charAt(0).toUpperCase() : 'A')
                )}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold leading-tight truncate max-w-[120px]">{user?.fullName || user?.username || 'Admin Prime'}</p>
                <p className="text-xs text-[#00e5ff] leading-tight">System Operator</p>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar relative">
          <Outlet />
        </div>
      </main>

    </div>
  );
}
