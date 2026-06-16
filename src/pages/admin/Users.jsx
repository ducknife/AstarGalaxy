import React, { useState } from 'react';
import { Shield, ShieldOff, Search, Trash2, Plus, X, Loader2 } from 'lucide-react';
import CustomDropdown from '../../components/ui/dropdown/CustomDropdown';
import { useFetch } from '../../hooks/useFetch';
import { useMutation } from '../../hooks/useMutation';
import { authApi } from '../../api';

export default function Users() {
  const { data: users, loading, refetch } = useFetch('/api/users', null, { fallback: [] });
  const { mutate: put } = useMutation('put');
  const { mutate: del } = useMutation('delete');

  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [newUser, setNewUser] = useState({ username: '', email: '', fullName: '', password: '' });
  const [creating, setCreating] = useState(false);

  const list = Array.isArray(users) ? users : [];
  const filtered = list.filter((u) => {
    const matchSearch = !search
      || (u.username || '').toLowerCase().includes(search.toLowerCase())
      || (u.email || '').toLowerCase().includes(search.toLowerCase());
    const matchRole = !filterRole || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const toggleRole = async (u) => {
    const newRole = u.role === 'ROLE_ADMIN' ? 'ROLE_USER' : 'ROLE_ADMIN';
    try { await put(`/api/users/${u.id}/role`, { role: newRole }); refetch(); } catch (_) { /* ignore */ }
  };

  const handleDelete = async (id) => {
    try { await del(`/api/users/${id}`); refetch(); } catch (_) { /* ignore */ }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await authApi.register(newUser);
      setShowAddForm(false);
      setNewUser({ username: '', email: '', fullName: '', password: '' });
      refetch();
    } catch (_) { /* ignore */ } finally { setCreating(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl text-white">Users Management</h1>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-[#00e5ff] text-black rounded-xl hover:bg-[#00bfa5] font-semibold transition-colors flex items-center gap-2"
        >
          <Plus size={18} /> Add User
        </button>
      </div>

      {showAddForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#131314] w-full max-w-md rounded-2xl border border-white/10 flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-xl text-white">Add New User</h2>
              <button onClick={() => setShowAddForm(false)} className="p-2 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            <form className="p-6 space-y-4" onSubmit={handleCreate}>
              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">Username</label>
                <input type="text" required value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  placeholder="e.g. commander_sheppard" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">Full Name</label>
                <input type="text" value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  placeholder="Commander Sheppard" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">Email Address</label>
                <input type="email" required value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="email@domain.com" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">Password</label>
                <input type="password" required value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="••••••••" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
              </div>
              <div className="pt-4">
                <button type="submit" disabled={creating} className="w-full py-3 bg-[#00e5ff] hover:bg-[#00bfa5] text-black font-semibold rounded-xl transition-colors disabled:opacity-50">
                  {creating ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-[#131314] p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search username or email..." className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
        </div>
        <div className="w-[180px]">
          <CustomDropdown
            label="All Roles"
            options={[{ label: 'All Roles', value: '' }, { label: 'Admin', value: 'ROLE_ADMIN' }, { label: 'User', value: 'ROLE_USER' }]}
            selectedValue={filterRole}
            onSelect={setFilterRole}
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-[#131314] rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">User</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Role</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Status</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={4} className="p-8 text-center"><Loader2 className="animate-spin inline text-white/40" /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-white/40">No users</td></tr>
              ) : (
                filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#00e5ff]/10 flex items-center justify-center font-semibold text-[#00e5ff] border border-[#00e5ff]/20 overflow-hidden">
                          {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" /> : (user.username?.charAt(0).toUpperCase() || '?')}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{user.fullName || user.username}</p>
                          <p className="text-xs text-white/50">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded text-xs font-semibold ${user.role === 'ROLE_ADMIN' ? 'bg-[#1e1332] text-[#c084fc]' : 'bg-white/5 text-white/70'}`}>
                        {user.role === 'ROLE_ADMIN' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded text-xs font-semibold ${user.status === 'ACTIVE' ? 'bg-[#0a2918] text-[#1fd65f]' : 'bg-[#2a1114] text-[#ff4d4d]'}`}>
                        {user.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => toggleRole(user)}
                          className="p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-semibold px-3 bg-[#00e5ff]/10 hover:bg-[#00e5ff]/20 text-[#00e5ff]"
                          title={user.role === 'ROLE_ADMIN' ? 'Demote to User' : 'Promote to Admin'}
                        >
                          {user.role === 'ROLE_ADMIN' ? <><ShieldOff size={16} /> Demote</> : <><Shield size={16} /> Promote</>}
                        </button>
                        <button onClick={() => handleDelete(user.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors" title="Delete">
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
    </div>
  );
}
