import React, { useState, useEffect } from 'react';
import { Save, Image as ImageIcon, Truck, Mail, ShieldAlert, Check, Loader2 } from 'lucide-react';
import CustomDropdown from '../../components/ui/dropdown/CustomDropdown';

const STORAGE_KEY = 'astar_admin_settings';

const DEFAULTS = {
  heroHeadline: 'DISCOVER THE UNIVERSE',
  heroSubheadline: 'Your journey to the stars begins with the finest spacecraft ever engineered.',
  heroVideoUrl: '/assets/hero-bg.mp4',
  baseShipping: 5000,
  freeShippingThreshold: 100000,
  storeStatus: 'online',
  supportEmail: 'support@astargalaxy.com',
  orderConfirmationEmails: true,
  notifyAdminsOnReview: true,
  sessionTimeout: 60,
};

const loadSettings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { ...DEFAULTS, ...saved };
  } catch {
    return { ...DEFAULTS };
  }
};

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState(DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const set = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    setSaving(true);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }, 300);
  };

  const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <h1 className="text-3xl text-white mb-8">System Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        <div className="md:col-span-1 space-y-2">
          {[
            { k: 'general', t: 'General Appearance' },
            { k: 'shipping', t: 'Shipping & Operations' },
            { k: 'email', t: 'Email & Notifications' },
            { k: 'security', t: 'Security & Access' },
          ].map(({ k, t }) => (
            <button key={k} onClick={() => setActiveTab(k)}
              className={`w-full text-left px-4 py-3 font-semibold transition-colors ${activeTab === k ? 'bg-[#00e5ff]/10 text-[#00e5ff] border-l-2 border-[#00e5ff] rounded-r-xl' : 'text-white/50 hover:text-white hover:bg-white/5 rounded-xl'}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="md:col-span-2 space-y-6">

          {activeTab === 'general' && (
            <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 space-y-6 animate-[fadeIn_0.3s_ease-out]">
              <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
                <ImageIcon className="text-[#00e5ff]" />
                <h2 className="text-xl text-white">Hero Banner Configuration</h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Main Headline</label>
                <input type="text" value={settings.heroHeadline} onChange={(e) => set('heroHeadline', e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Sub-headline</label>
                <input type="text" value={settings.heroSubheadline} onChange={(e) => set('heroSubheadline', e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Background Video URL</label>
                <input type="text" value={settings.heroVideoUrl} onChange={(e) => set('heroVideoUrl', e.target.value)} className={inputCls} />
              </div>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 space-y-6 animate-[fadeIn_0.3s_ease-out]">
              <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
                <Truck className="text-[#00e5ff]" />
                <h2 className="text-xl text-white">Store Operations & Shipping</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Default Base Shipping ($)</label>
                  <input type="number" value={settings.baseShipping} onChange={(e) => set('baseShipping', Number(e.target.value))} className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Free Shipping Threshold ($)</label>
                  <input type="number" value={settings.freeShippingThreshold} onChange={(e) => set('freeShippingThreshold', Number(e.target.value))} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Store Status</label>
                <CustomDropdown
                  label="Store Status"
                  options={[
                    { label: 'Online & Accepting Orders', value: 'online' },
                    { label: 'Maintenance Mode (Visitors see coming soon)', value: 'maintenance' },
                  ]}
                  selectedValue={settings.storeStatus}
                  onSelect={(v) => set('storeStatus', v)}
                />
              </div>
            </div>
          )}

          {activeTab === 'email' && (
            <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 space-y-6 animate-[fadeIn_0.3s_ease-out]">
              <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
                <Mail className="text-[#00e5ff]" />
                <h2 className="text-xl text-white">Email & Notifications</h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Support Email Address</label>
                <input type="email" value={settings.supportEmail} onChange={(e) => set('supportEmail', e.target.value)} className={inputCls} />
              </div>
              {[
                { k: 'orderConfirmationEmails', t: 'Send Order Confirmation Emails' },
                { k: 'notifyAdminsOnReview', t: 'Notify Admins on New Review' },
              ].map(({ k, t }) => (
                <label key={k} className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={!!settings[k]} onChange={(e) => set(k, e.target.checked)} className="peer hidden" />
                  <div className="w-5 h-5 rounded border-2 border-white/40 flex items-center justify-center transition-all duration-200 shrink-0 peer-checked:bg-[#00e5ff] peer-checked:border-[#00e5ff]">
                    <Check size={14} strokeWidth={4} className="text-black scale-0 transition-transform duration-200 peer-checked:scale-100" />
                  </div>
                  <span className="text-white font-medium">{t}</span>
                </label>
              ))}
            </div>
          )}

          {activeTab === 'security' && (
            <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 space-y-6 animate-[fadeIn_0.3s_ease-out]">
              <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
                <ShieldAlert className="text-[#00e5ff]" />
                <h2 className="text-xl text-white">Security & Access</h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Admin Session Timeout (Minutes)</label>
                <input type="number" value={settings.sessionTimeout} onChange={(e) => set('sessionTimeout', Number(e.target.value))} className={inputCls} />
              </div>
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                <h3 className="text-red-400 font-semibold mb-2">Danger Zone</h3>
                <p className="text-white/60 text-sm mb-4">Reset all local admin settings to their default values.</p>
                <button
                  onClick={() => { localStorage.removeItem(STORAGE_KEY); setSettings({ ...DEFAULTS }); setSaved(false); }}
                  className="px-4 py-2 bg-red-500/20 text-red-400 font-semibold rounded-lg border border-red-500/30 hover:bg-red-500 hover:text-white transition-colors">
                  Reset Settings to Default
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-end items-center gap-4 pt-4">
            {saved && <span className="text-emerald-400 text-sm flex items-center gap-1"><Check size={16} /> Saved</span>}
            <button onClick={handleSave} disabled={saving}
              className="px-8 py-4 bg-[linear-gradient(135deg,#00e5ff,#0097a7)] text-black font-semibold rounded-xl flex items-center justify-center gap-2 transition-all hover:-translate-y-1 disabled:opacity-60">
              {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
