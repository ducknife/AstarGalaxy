import React, { useState } from 'react';
import { Eye, Search, X, Truck, Box, Calendar, Loader2 } from 'lucide-react';
import CustomDropdown from '../../components/ui/dropdown/CustomDropdown';
import { useFetch } from '../../hooks/useFetch';
import { useMutation } from '../../hooks/useMutation';

const STATUS_OPTIONS = [
  { label: 'Created', value: 'CREATED' },
  { label: 'Shipped', value: 'SHIPPED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const statusColor = (s) => {
  if (s === 'SHIPPED') return 'text-[#1fd65f] bg-[#0a2918]';
  if (s === 'CANCELLED') return 'text-[#ff4d4d] bg-[#2a1114]';
  return 'text-[#eab308] bg-[#2a1f11]';
};

export default function Orders() {
  const { data: orders, loading, refetch } = useFetch('/api/orders', null, { fallback: [] });
  const { mutate: put } = useMutation('put');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState('');
  const [newStatus, setNewStatus] = useState('CREATED');

  const list = Array.isArray(orders) ? orders : [];
  const filtered = list.filter((o) =>
    !search || (o.id || '').toLowerCase().includes(search.toLowerCase())
    || (o.userId || '').toLowerCase().includes(search.toLowerCase()));

  const handleUpdate = async () => {
    if (!selectedOrder) return;
    try {
      await put(`/api/orders/${selectedOrder.id}/status`, { status: newStatus });
      setSelectedOrder(null);
      refetch();
    } catch (_) { /* ignore */ }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl text-white mb-6">Orders Management</h1>

      <div className="bg-[#131314] p-4 rounded-2xl border border-white/5">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID or customer..." className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
        </div>
      </div>

      <div className="bg-[#131314] rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Order ID</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Customer</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Date</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Items</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Total</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Status</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={7} className="p-8 text-center"><Loader2 className="animate-spin inline text-white/40" /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-white/40">No orders</td></tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02] transition-colors cursor-pointer"
                    onClick={() => { setSelectedOrder(order); setNewStatus(order.status || 'CREATED'); }}>
                    <td className="p-4 font-semibold text-[#00e5ff]">#{order.id?.slice(-8)}</td>
                    <td className="p-4 text-white">{order.userId}</td>
                    <td className="p-4 text-white/60 text-sm whitespace-nowrap">{order.createdAt ? new Date(order.createdAt).toLocaleDateString('vi-VN') : '—'}</td>
                    <td className="p-4 text-white/60">{(order.items || []).length}</td>
                    <td className="p-4 font-semibold text-white">${(order.totalAmount || 0).toLocaleString()}</td>
                    <td className="p-4"><span className={`px-3 py-1 rounded-md text-xs font-semibold ${statusColor(order.status)}`}>{order.status}</span></td>
                    <td className="p-4 text-right">
                      <button className="p-2 bg-white/5 hover:bg-[#00e5ff]/10 text-white hover:text-[#00e5ff] rounded-lg transition-colors" title="View Details">
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#131314] w-full max-w-3xl rounded-2xl border border-white/10 flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-2xl text-white">Order #{selectedOrder.id?.slice(-8)}</h2>
              <button onClick={() => setSelectedOrder(null)} className="p-2 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-8">
              <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-3">
                <h3 className="text-white font-semibold flex items-center gap-2"><Truck size={18} className="text-[#00e5ff]" /> Shipping Info</h3>
                <div className="text-sm text-white/70 space-y-1">
                  <p><span className="text-white/40">Customer:</span> {selectedOrder.userId}</p>
                  <p><span className="text-white/40">Order date:</span> {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString('vi-VN') : '—'}</p>
                  <p><span className="text-white/40">Address:</span> {selectedOrder.shippingInfo?.address || '—'}</p>
                  <p><span className="text-white/40">Carrier:</span> {selectedOrder.shippingInfo?.carrier || '—'}</p>
                </div>
              </div>

              <div>
                <h3 className="text-white font-semibold flex items-center gap-2 mb-4"><Box size={18} className="text-[#00e5ff]" /> Order Items</h3>
                <div className="border border-white/5 rounded-xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-white/5 border-b border-white/5 text-sm text-white/50">
                      <tr><th className="p-3 font-medium">Item</th><th className="p-3 font-medium text-center">Qty</th><th className="p-3 font-medium text-right">Price</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-white text-sm">
                      {(selectedOrder.items || []).map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-3">{item.name}</td>
                          <td className="p-3 text-center">{item.quantity}</td>
                          <td className="p-3 text-right">${(item.price || 0).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-white/5 border-t border-white/5">
                      <tr>
                        <td colSpan="2" className="p-3 text-right font-semibold text-white/70">Total:</td>
                        <td className="p-3 text-right font-semibold text-[#00e5ff] text-lg">${(selectedOrder.totalAmount || 0).toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/5 bg-white/[0.02] flex items-center gap-3 rounded-b-2xl">
              <div className="w-[160px]">
                <CustomDropdown label="Update Status" options={STATUS_OPTIONS} selectedValue={newStatus} onSelect={setNewStatus} dropUp />
              </div>
              <button onClick={handleUpdate} className="px-4 py-2 bg-[#00e5ff]/10 text-[#00e5ff] rounded-lg font-semibold hover:bg-[#00e5ff]/20 transition-colors text-sm">
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
