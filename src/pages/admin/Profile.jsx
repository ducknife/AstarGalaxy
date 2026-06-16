import React, { useRef, useState } from 'react';
import { Camera, Save, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/useAuth';
import { userApi } from '../../api';

export default function AdminProfile() {
  const { user, checkAuth } = useAuth();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ fullName: user?.fullName || '', phoneNumber: user?.phoneNumber || '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const avatarSrc = user?.avatarUrl
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || user?.username || 'Admin')}&background=00e5ff&color=131314&bold=true`;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    try { await userApi.updateProfile(form); await checkAuth(); setMsg({ ok: true, t: 'Saved.' }); }
    catch (_) { setMsg({ ok: false, t: 'Failed to save.' }); }
    finally { setSaving(false); }
  };

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { await userApi.uploadAvatar(file); await checkAuth(); } catch (_) { /* ignore */ }
  };

  const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <h1 className="text-3xl text-white mb-8">Admin Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 flex flex-col items-center">
            <div className="relative group mb-4">
              <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-[#00e5ff]/50">
                <img src={avatarSrc} alt="Admin Avatar" className="w-full h-full object-cover" />
              </div>
              <label className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera size={24} className="text-white mb-1" />
                <span className="text-xs text-white font-medium">Upload</span>
                <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={handleAvatar} />
              </label>
            </div>
            <h2 className="text-xl text-white">{user?.fullName || user?.username}</h2>
            <p className="text-[#00e5ff] text-sm font-medium mb-4 flex items-center gap-2">
              <Shield size={14} /> {user?.role === 'ROLE_ADMIN' ? 'System Operator' : 'User'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 space-y-6">
            <h2 className="text-xl text-white mb-4 border-b border-white/5 pb-4">Personal Information</h2>
            {msg && <p className={`text-sm ${msg.ok ? 'text-green-300' : 'text-red-300'}`}>{msg.t}</p>}
            <form className="space-y-6" onSubmit={handleSave}>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Full Name</label>
                <input type="text" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Email Address</label>
                <input type="email" value={user?.email || ''} readOnly className={`${inputCls} text-white/60 cursor-not-allowed`} />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Phone Number</label>
                <input type="tel" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} className={inputCls} />
              </div>
              <div className="flex justify-end pt-4 border-t border-white/5">
                <button type="submit" disabled={saving} className="px-8 py-3 bg-[linear-gradient(135deg,#00e5ff,#0097a7)] text-black font-semibold rounded-xl flex items-center justify-center gap-2 transition-all hover:-translate-y-1 disabled:opacity-50">
                  <Save size={20} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
