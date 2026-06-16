import React, { useState } from 'react';
import { Package, Loader2 } from 'lucide-react';
import { useFetch } from '../../../hooks/useFetch';
import { orderApi } from '../../../api';
import { useMutation } from '../../../hooks/useMutation';

const TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'CREATED', label: 'To Ship' },
  { key: 'SHIPPED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

const STATUS_STYLE = {
  CREATED: 'text-amber-300 bg-amber-500/10 border-amber-500/30',
  SHIPPED: 'text-green-300 bg-green-500/10 border-green-500/30',
  CANCELLED: 'text-red-300 bg-red-500/10 border-red-500/30',
};

export default function Orders() {
  const [tab, setTab] = useState('ALL');
  const { data: orders, loading, refetch } = useFetch('/api/orders/my-orders', null, { fallback: [] });
  const { mutate: cancelOrder, loading: cancelling } = useMutation('put', { onSuccess: refetch });

  const list = Array.isArray(orders) ? orders : [];
  const filtered = tab === 'ALL' ? list : list.filter((o) => o.status === tab);

  const handleCancel = async (id) => {
    try {
      await cancelOrder(`/api/orders/${id}/cancel`);
    } catch (_) { /* handled by hook */ }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-6 border-b border-white/10 pb-4">Purchase History</h2>

      {/* Order Tabs */}
      <div className="flex gap-6 mb-8 border-b border-white/5 pb-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`pb-2 transition-colors ${
              tab === t.key
                ? 'text-[#00e5ff] font-medium border-b-2 border-[#00e5ff]'
                : 'text-white/90 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-white/40" size={32} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col gap-4 text-center py-20 text-white/90 items-center">
          <Package size={48} className="text-white/20" />
          <p>No orders yet</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((order) => (
            <div key={order.id} className="bg-black/40 border border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-white/50 text-sm">Order #{order.id?.slice(-8)}</span>
                  {order.createdAt && (
                    <span className="block text-white/40 text-xs mt-0.5">
                      Đặt ngày {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </span>
                  )}
                </div>
                <span className={`text-xs px-3 py-1 rounded-full border ${STATUS_STYLE[order.status] || 'text-white/70 bg-white/5 border-white/10'}`}>
                  {order.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {(order.items || []).map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-white/80">{item.name} × {item.quantity}</span>
                    <span className="text-white/60">{(item.price * item.quantity).toLocaleString()}₫</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-[#00e5ff] font-semibold">
                  Total: {(order.totalAmount || 0).toLocaleString()}₫
                </span>
                {order.status === 'CREATED' && (
                  <button
                    onClick={() => handleCancel(order.id)}
                    disabled={cancelling}
                    className="px-4 py-1.5 text-sm border border-red-500/30 text-red-300 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
