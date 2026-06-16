import React, { useState, useRef, useEffect } from 'react';
import { Camera, MapPin, Plus, Trash2, Pencil, Star, X } from 'lucide-react';
import SubmitButton from '../../../components/ui/buttons/SubmitButton';
import { useAuth } from '../../../contexts/useAuth';
import { userApi } from '../../../api';

const EMPTY_ADDRESS = { street: '', ward: '', district: '', city: '', isDefault: false };

export default function Profile() {
  const { user, checkAuth } = useAuth();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  // ----- Addresses -----
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrSaving, setAddrSaving] = useState(false);

  useEffect(() => {
    setAddresses(user?.addresses || []);
  }, [user]);

  const resetAddrForm = () => {
    setAddrForm(EMPTY_ADDRESS);
    setEditingAddrId(null);
    setShowAddrForm(false);
  };

  const startEditAddr = (a) => {
    setAddrForm({ street: a.street || '', ward: a.ward || '', district: a.district || '', city: a.city || '', isDefault: !!a.isDefault });
    setEditingAddrId(a.id);
    setShowAddrForm(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!addrForm.street.trim() || !addrForm.city.trim()) {
      setMessage({ type: 'error', text: 'Street and city are required.' });
      return;
    }
    setAddrSaving(true);
    try {
      const res = editingAddrId
        ? await userApi.updateAddress(editingAddrId, addrForm)
        : await userApi.addAddress(addrForm);
      setAddresses(Array.isArray(res.data) ? res.data : []);
      resetAddrForm();
      setMessage({ type: 'success', text: 'Address saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to save address.' });
    } finally {
      setAddrSaving(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const res = await userApi.deleteAddress(id);
      setAddresses(Array.isArray(res.data) ? res.data : []);
    } catch (_) {
      setMessage({ type: 'error', text: 'Failed to delete address.' });
    }
  };

  const handleSetDefault = async (a) => {
    try {
      const res = await userApi.updateAddress(a.id, { ...a, isDefault: true });
      setAddresses(Array.isArray(res.data) ? res.data : []);
    } catch (_) { /* ignore */ }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await userApi.updateProfile(formData);
      await checkAuth();
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      await userApi.uploadAvatar(file);
      await checkAuth();
      setMessage({ type: 'success', text: 'Avatar updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to upload avatar.' });
    } finally {
      setUploading(false);
    }
  };

  const avatarSrc = user?.avatarUrl
    || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'Alex'}&backgroundColor=1b1b1b`;

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-6 border-b border-white/10 pb-4">My Profile</h2>
      <p className="text-white/70 mb-8">Manage your personal information and account security.</p>

      {message && (
        <div className={`mb-6 px-4 py-3 rounded-lg text-sm ${
          message.type === 'success'
            ? 'bg-green-500/10 border border-green-500/30 text-green-300'
            : 'bg-red-500/10 border border-red-500/30 text-red-300'
        }`}>
          {message.text}
        </div>
      )}

      <div className="flex flex-col-reverse md:flex-row gap-12 max-w-4xl">

        {/* Left Column: Form Info */}
        <div className="flex-1">
          <form className="space-y-6" onSubmit={handleSave}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Username (Read-only) */}
              <div>
                <label className="block text-white/70 text-sm mb-2">Username</label>
                <input
                  type="text"
                  value={user?.username || ''}
                  readOnly
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white/60 cursor-not-allowed focus:outline-none"
                />
              </div>

              {/* Email (Read-only) */}
              <div>
                <label className="block text-white/70 text-sm mb-2">Email</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white/60 cursor-not-allowed focus:outline-none"
                />
              </div>

              {/* Full Name */}
              <div className="sm:col-span-2">
                <label className="block text-white/70 text-sm mb-2">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00e5ff] transition-colors"
                  placeholder="Enter your full name"
                />
              </div>

              {/* Phone */}
              <div className="sm:col-span-2">
                <label className="block text-white/70 text-sm mb-2">Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00e5ff] transition-colors"
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-6">
              <SubmitButton disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</SubmitButton>
            </div>
          </form>
        </div>

        {/* Right Column: Avatar */}
        <div className="w-full md:w-64 flex flex-col items-center md:items-start md:border-l md:border-white/10 md:pl-12 pt-2">
          <div className="relative group mb-6">
            <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-white/20 bg-black/40 flex items-center justify-center">
              <img
                src={avatarSrc}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Hover Camera Icon */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
            >
              <Camera size={24} className="text-white" />
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={handleAvatarChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-5 py-2 border border-white/20 hover:border-white/50 hover:bg-white/5 text-white text-sm rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Camera size={16} />
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>

          <p className="text-white/40 text-xs mt-4 text-center md:text-left leading-relaxed">
            File size: maximum 1MB.<br />
            File extension: .JPEG, .PNG
          </p>
        </div>

      </div>

      {/* ----- Shipping Addresses ----- */}
      <div className="mt-12 pt-8 border-t border-white/10 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <MapPin size={20} className="text-[#00e5ff]" /> Shipping Addresses
          </h3>
          {!showAddrForm && (
            <button
              type="button"
              onClick={() => { setAddrForm(EMPTY_ADDRESS); setEditingAddrId(null); setShowAddrForm(true); }}
              className="px-4 py-2 bg-[#00e5ff]/10 text-[#00e5ff] border border-[#00e5ff]/30 rounded-lg text-sm font-semibold hover:bg-[#00e5ff]/20 transition-colors flex items-center gap-2"
            >
              <Plus size={16} /> Add Address
            </button>
          )}
        </div>

        {showAddrForm && (
          <form onSubmit={handleSaveAddress} className="bg-[#1b1b1b] border border-white/10 rounded-xl p-5 mb-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-white font-medium">{editingAddrId ? 'Edit Address' : 'New Address'}</h4>
              <button type="button" onClick={resetAddrForm} className="text-white/40 hover:text-white"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-white/70 text-sm mb-2">Street</label>
                <input type="text" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                  placeholder="123 Galaxy Ave" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00e5ff] transition-colors" />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-2">Ward</label>
                <input type="text" value={addrForm.ward} onChange={(e) => setAddrForm({ ...addrForm, ward: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00e5ff] transition-colors" />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-2">District</label>
                <input type="text" value={addrForm.district} onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00e5ff] transition-colors" />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-2">City</label>
                <input type="text" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  placeholder="Neo Saigon" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00e5ff] transition-colors" />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-white/70 text-sm cursor-pointer">
                  <input type="checkbox" checked={addrForm.isDefault} onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })} className="accent-[#00e5ff] w-4 h-4" />
                  Set as default
                </label>
              </div>
            </div>
            <SubmitButton disabled={addrSaving}>{addrSaving ? 'Saving...' : 'Save Address'}</SubmitButton>
          </form>
        )}

        {addresses.length === 0 ? (
          <p className="text-white/40 text-sm py-6 text-center bg-[#1b1b1b]/40 rounded-xl border border-white/5">No addresses yet. Add one for faster checkout.</p>
        ) : (
          <div className="space-y-3">
            {addresses.map((a) => (
              <div key={a.id} className="flex items-start justify-between gap-4 bg-[#1b1b1b]/60 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-[#00e5ff] mt-1 shrink-0" />
                  <div>
                    <p className="text-white text-sm">
                      {[a.street, a.ward, a.district, a.city].filter(Boolean).join(', ')}
                    </p>
                    {a.isDefault && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#00e5ff] mt-1">
                        <Star size={12} className="fill-current" /> Default
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!a.isDefault && (
                    <button type="button" onClick={() => handleSetDefault(a)} title="Set as default"
                      className="p-2 text-white/40 hover:text-[#00e5ff] hover:bg-white/5 rounded-lg transition-colors"><Star size={16} /></button>
                  )}
                  <button type="button" onClick={() => startEditAddr(a)} title="Edit"
                    className="p-2 text-white/40 hover:text-white hover:bg-white/5 rounded-lg transition-colors"><Pencil size={16} /></button>
                  <button type="button" onClick={() => handleDeleteAddress(a.id)} title="Delete"
                    className="p-2 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
