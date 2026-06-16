import React, { useState } from 'react';
import { Ticket, Plus, Trash2, Calendar, Percent, DollarSign, Check, Loader2, Users, Search, X } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { useMutation } from '../../hooks/useMutation';
import { voucherApi } from '../../api';

export default function Vouchers() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ code: '', discountType: 'percent', discountValue: '', minOrderValue: '', endDate: '' });

  const { data: vouchers, loading, refetch } = useFetch('/api/vouchers', null, { fallback: [] });
  const { data: users } = useFetch('/api/users', null, { fallback: [] });
  const { mutate: post, loading: creating } = useMutation('post');
  const { mutate: del } = useMutation('delete');

  // Gán voucher cho nhóm user
  const [assignTarget, setAssignTarget] = useState(null); // voucher đang gán
  const [selectedUsers, setSelectedUsers] = useState([]); // danh sách username
  const [userSearch, setUserSearch] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [assignMsg, setAssignMsg] = useState(null);

  const list = Array.isArray(vouchers) ? vouchers : [];
  const userList = Array.isArray(users) ? users : [];
  const filteredUsers = userList.filter((u) =>
    !userSearch
    || (u.username || '').toLowerCase().includes(userSearch.toLowerCase())
    || (u.email || '').toLowerCase().includes(userSearch.toLowerCase())
    || (u.fullName || '').toLowerCase().includes(userSearch.toLowerCase()));

  const openAssign = (voucher) => {
    setAssignTarget(voucher);
    setSelectedUsers([]);
    setUserSearch('');
    setAssignMsg(null);
  };

  const toggleUser = (username) => {
    setSelectedUsers((prev) =>
      prev.includes(username) ? prev.filter((x) => x !== username) : [...prev, username]);
  };

  const handleAssign = async () => {
    if (!assignTarget || selectedUsers.length === 0) return;
    setAssigning(true);
    setAssignMsg(null);
    try {
      const res = await voucherApi.assign(assignTarget.id, selectedUsers);
      const n = Array.isArray(res.data) ? res.data.length : 0;
      setAssignMsg({ ok: true, text: `Assigned to ${n} user(s)${n < selectedUsers.length ? ` (${selectedUsers.length - n} already had it)` : ''}.` });
      setSelectedUsers([]);
    } catch (_) {
      setAssignMsg({ ok: false, text: 'Failed to assign voucher.' });
    } finally {
      setAssigning(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    try {
      await post('/api/vouchers', {
        code: form.code.toUpperCase(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue) || 0,
        minOrderValue: Number(form.minOrderValue) || 0,
        startDate: new Date().toISOString(),
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
      });
      setForm({ code: '', discountType: 'percent', discountValue: '', minOrderValue: '', endDate: '' });
      setShowAddForm(false);
      refetch();
    } catch (_) { /* ignore */ }
  };

  const handleDelete = async (id) => {
    try { await del(`/api/vouchers/${id}`); refetch(); } catch (_) { /* ignore */ }
  };

  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl text-white">Vouchers Management</h1>
          <p className="text-white/50 text-sm mt-1">Voucher tạo ở đây là <span className="text-[#00e5ff]">public</span> — ai cũng claim được ở Vouchers Hub. Nút <span className="text-[#00e5ff]">Assign</span> để gán thẳng cho user cụ thể.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-[#00e5ff] text-black rounded-xl font-semibold hover:bg-[#00bfa5] transition-colors flex items-center gap-2"
        >
          {showAddForm ? <Trash2 size={18} /> : <Plus size={18} />}
          {showAddForm ? 'Cancel' : 'Create Voucher'}
        </button>
      </div>

      {showAddForm && (
        <div className="bg-[#131314] p-6 rounded-2xl border border-[#00e5ff]/30 mb-8">
          <h2 className="text-xl text-white mb-6">Create New Voucher</h2>
          <form className="space-y-6" onSubmit={handleCreate}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Voucher Code</label>
                <div className="relative">
                  <Ticket size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="e.g. SUMMER-SALE" required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white uppercase focus:outline-none focus:border-[#00e5ff]/50 transition-colors font-semibold tracking-widest" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Discount Type</label>
                <div className="flex gap-4">
                  {[{ k: 'percent', I: Percent, t: 'Percentage' }, { k: 'fixed', I: DollarSign, t: 'Fixed Amount' }].map(({ k, I, t }) => (
                    <label key={k} className={`flex-1 flex items-center justify-center gap-3 py-3 rounded-xl cursor-pointer border transition-colors ${form.discountType === k ? 'bg-[#00e5ff]/5 border-[#00e5ff] text-white' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}>
                      <input type="radio" name="vtype" className="hidden" checked={form.discountType === k} onChange={() => setForm({ ...form, discountType: k })} />
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${form.discountType === k ? 'bg-[#00e5ff] border-[#00e5ff]' : 'border-white/40'}`}>
                        <Check size={12} strokeWidth={4} className={`text-black ${form.discountType === k ? 'scale-100' : 'scale-0'}`} />
                      </div>
                      <div className="flex items-center gap-2">
                        <I size={16} className={form.discountType === k ? 'text-[#00e5ff]' : 'text-white/50'} />
                        <span className="font-medium">{t}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Discount Value</label>
                <input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                  placeholder={form.discountType === 'percent' ? '10' : '5000'} required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Min Order Value</label>
                <input type="number" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
                  placeholder="10000" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Expiry Date</label>
                <div className="relative">
                  <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" style={{ colorScheme: 'dark' }} />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-white/5">
              <button type="submit" disabled={creating} className="px-8 py-3 bg-[linear-gradient(135deg,#00e5ff,#0097a7)] text-black font-semibold rounded-xl transition-all hover:-translate-y-1 disabled:opacity-50">
                {creating ? 'Creating...' : 'Generate Voucher'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-[#131314] rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Code</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Discount</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Min Order</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Expires</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="animate-spin inline text-white/40" /></td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-white/40">No vouchers</td></tr>
              ) : (
                list.map((v) => (
                  <tr key={v.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4">
                      <span className="font-semibold text-[#00e5ff] tracking-wider bg-[#00e5ff]/10 px-3 py-1 rounded border border-[#00e5ff]/20">{v.code}</span>
                    </td>
                    <td className="p-4 font-semibold text-white">
                      {v.discountType === 'percent' ? `${v.discountValue}% OFF` : `$${(v.discountValue || 0).toLocaleString()} OFF`}
                    </td>
                    <td className="p-4 text-white/70">${(v.minOrderValue || 0).toLocaleString()}</td>
                    <td className="p-4 text-white/70">{fmtDate(v.endDate)}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openAssign(v)} className="px-3 py-2 bg-[#00e5ff]/10 hover:bg-[#00e5ff]/20 text-[#00e5ff] rounded-lg transition-colors text-sm font-semibold flex items-center gap-2" title="Assign to users">
                          <Users size={15} /> Assign
                        </button>
                        <button onClick={() => handleDelete(v.id)} className="p-2 bg-white/5 hover:bg-red-500/10 text-white hover:text-red-500 rounded-lg transition-colors opacity-50 group-hover:opacity-100" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign voucher to selected users */}
      {assignTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#131314] w-full max-w-lg rounded-2xl border border-white/10 flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div>
                <h2 className="text-xl text-white flex items-center gap-2"><Users size={20} className="text-[#00e5ff]" /> Assign Voucher</h2>
                <p className="text-sm text-white/50 mt-1">Code: <span className="text-[#00e5ff] font-semibold tracking-wider">{assignTarget.code}</span></p>
              </div>
              <button onClick={() => setAssignTarget(null)} className="p-2 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 border-b border-white/5">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="text" value={userSearch} onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user by name / email / username..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
              </div>
              <p className="text-xs text-white/40 mt-2">{selectedUsers.length} selected</p>
            </div>

            <div className="p-3 overflow-y-auto custom-scrollbar flex-1">
              {filteredUsers.length === 0 ? (
                <p className="text-white/40 text-center py-8 text-sm">No users</p>
              ) : (
                filteredUsers.map((u) => {
                  const checked = selectedUsers.includes(u.username);
                  return (
                    <button key={u.id} onClick={() => toggleUser(u.username)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${checked ? 'bg-[#00e5ff]/10' : 'hover:bg-white/5'}`}>
                      <div className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${checked ? 'bg-[#00e5ff] border-[#00e5ff]' : 'border-white/30'}`}>
                        {checked && <Check size={14} className="text-black" strokeWidth={3} />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-white text-sm truncate">{u.fullName || u.username}</p>
                        <p className="text-white/40 text-xs truncate">@{u.username} · {u.email}</p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="p-6 border-t border-white/5 flex items-center justify-between gap-3">
              {assignMsg ? (
                <span className={`text-sm ${assignMsg.ok ? 'text-emerald-400' : 'text-red-400'}`}>{assignMsg.text}</span>
              ) : <span />}
              <button onClick={handleAssign} disabled={assigning || selectedUsers.length === 0}
                className="px-5 py-2.5 bg-[#00e5ff] text-black rounded-xl font-semibold hover:bg-[#00bfa5] transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                {assigning ? 'Assigning...' : `Assign to ${selectedUsers.length || ''} user${selectedUsers.length === 1 ? '' : 's'}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
