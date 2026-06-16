import React, { useEffect, useState } from 'react';
import { Bell, Package, CheckCircle, Tag, Settings as SettingsIcon, CreditCard, Loader2 } from 'lucide-react';
import { useAuth } from '../../../contexts/useAuth';
import { notificationApi } from '../../../api';

const ICON_BY_TYPE = {
  ORDER: Package,
  PROMO: Tag,
  PAYMENT: CreditCard,
  SYSTEM: SettingsIcon,
};

function timeAgo(date) {
  if (!date) return '';
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

export default function Notifications() {
  const { user } = useAuth();
  const userId = user?.username;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await notificationApi.getAll(userId);
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (_) {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [userId]);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch (_) { /* ignore */ }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead(userId);
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (_) { /* ignore */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-6">
        <h1 className="text-3xl text-white font-semibold flex items-center gap-3">
          <Bell className="text-[#00e5ff]" />
          Notifications
        </h1>
        <button
          onClick={handleMarkAllAsRead}
          className="text-[#00e5ff] text-sm hover:text-white transition-colors font-medium"
        >
          Mark all as read
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-white/40" size={32} />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col gap-4 text-center py-20 text-white/60 items-center">
          <Bell size={48} className="text-white/20" />
          <p>No notifications</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((notification) => {
            const Icon = ICON_BY_TYPE[notification.type] || Bell;
            const read = notification.isRead;
            return (
              <div
                key={notification.id}
                className={`flex items-start gap-4 p-5 rounded-2xl border transition-all hover:-translate-y-1 ${read ? 'bg-[#131314] border-white/5 opacity-70' : 'bg-white/5 border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.2)]'}`}
              >
                <div className="flex items-center justify-center shrink-0 text-[#00e5ff] pt-1">
                  <Icon size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 mb-1">
                    <h3 className={`text-lg font-semibold ${read ? 'text-white/80' : 'text-white'}`}>
                      {notification.title}
                    </h3>
                    <span className="text-white/40 text-xs whitespace-nowrap">{timeAgo(notification.createdAt)}</span>
                  </div>
                  <p className="text-white/60 text-sm leading-relaxed mb-3">
                    {notification.content}
                  </p>
                  {!read && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="text-white/40 hover:text-white text-xs transition-colors flex items-center gap-1"
                    >
                      <CheckCircle size={14} /> Mark as read
                    </button>
                  )}
                </div>
                {!read && (
                  <div className="w-3 h-3 rounded-full bg-[#00e5ff] shrink-0 mt-2 shadow-[0_0_10px_rgba(0,229,255,0.5)]"></div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
