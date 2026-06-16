import React, { useState } from 'react';
import { Plus, Trash2, Tag, Layers, Loader2 } from 'lucide-react';
import CustomDropdown from '../../components/ui/dropdown/CustomDropdown';
import { useFetch } from '../../hooks/useFetch';
import { useMutation } from '../../hooks/useMutation';

const slugify = (s) => (s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function Categories() {
  const [activeTab, setActiveTab] = useState('categories');
  const [parentCategory, setParentCategory] = useState('');
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [supForm, setSupForm] = useState({ name: '', email: '', phone: '', address: '' });

  const { data: categories, loading: catLoading, refetch: refetchCats } =
    useFetch('/api/categories', null, { fallback: [] });
  const { data: suppliers, loading: supLoading, refetch: refetchSups } =
    useFetch('/api/suppliers', null, { fallback: [] });

  const { mutate: post, loading: creating } = useMutation('post');
  const { mutate: del } = useMutation('delete');

  const catList = Array.isArray(categories) ? categories : [];
  const supList = Array.isArray(suppliers) ? suppliers : [];

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      if (activeTab === 'categories') {
        if (!catForm.name.trim()) return;
        await post('/api/categories', {
          name: catForm.name,
          slug: slugify(catForm.name),
          description: catForm.description,
          parentCategory: parentCategory || null,
        });
        setCatForm({ name: '', description: '' });
        setParentCategory('');
        refetchCats();
      } else {
        if (!supForm.name.trim()) return;
        await post('/api/suppliers', supForm);
        setSupForm({ name: '', email: '', phone: '', address: '' });
        refetchSups();
      }
    } catch (_) { /* ignore */ }
  };

  const handleDelete = async (id) => {
    try {
      if (activeTab === 'categories') {
        await del(`/api/categories/${id}`);
        refetchCats();
      } else {
        await del(`/api/suppliers/${id}`);
        refetchSups();
      }
    } catch (_) { /* ignore */ }
  };

  const list = activeTab === 'categories' ? catList : supList;
  const loading = activeTab === 'categories' ? catLoading : supLoading;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <h1 className="text-3xl text-white mb-8">Categories & Suppliers</h1>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveTab('categories')}
          className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-semibold transition-colors ${activeTab === 'categories' ? 'text-[#00e5ff] border-b-2 border-[#00e5ff] bg-[#00e5ff]/5' : 'text-white/50 hover:text-white'}`}
        >
          <Layers size={20} /> Categories
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-semibold transition-colors ${activeTab === 'suppliers' ? 'text-[#00e5ff] border-b-2 border-[#00e5ff] bg-[#00e5ff]/5' : 'text-white/50 hover:text-white'}`}
        >
          <Tag size={20} /> Suppliers
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">

        {/* Left Column - Add Form */}
        <div className="lg:col-span-1">
          <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 sticky top-24">
            <h2 className="text-xl text-white mb-6">Add New {activeTab === 'categories' ? 'Category' : 'Supplier'}</h2>

            <form className="space-y-4" onSubmit={handleAdd}>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Name</label>
                <input
                  type="text"
                  value={activeTab === 'categories' ? catForm.name : supForm.name}
                  onChange={(e) => activeTab === 'categories'
                    ? setCatForm({ ...catForm, name: e.target.value })
                    : setSupForm({ ...supForm, name: e.target.value })}
                  placeholder={`e.g. ${activeTab === 'categories' ? 'Exploration' : 'Stellar Tech'}`}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors"
                />
              </div>

              {activeTab === 'categories' && (
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Parent Category (Optional)</label>
                  <CustomDropdown
                    label="Parent Category (Optional)"
                    options={[{ label: 'None', value: '' }, ...catList.map((c) => ({ label: c.name, value: c.id }))]}
                    selectedValue={parentCategory}
                    onSelect={setParentCategory}
                  />
                </div>
              )}

              {activeTab === 'suppliers' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Contact Email</label>
                    <input
                      type="email"
                      value={supForm.email}
                      onChange={(e) => setSupForm({ ...supForm, email: e.target.value })}
                      placeholder="email@company.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={supForm.phone}
                      onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })}
                      placeholder="+84 ..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">
                  {activeTab === 'categories' ? 'Description' : 'Address'}
                </label>
                <textarea
                  rows="4"
                  value={activeTab === 'categories' ? catForm.description : supForm.address}
                  onChange={(e) => activeTab === 'categories'
                    ? setCatForm({ ...catForm, description: e.target.value })
                    : setSupForm({ ...supForm, address: e.target.value })}
                  placeholder="Brief description..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full py-3 bg-[#00e5ff] hover:bg-[#00bfa5] text-black font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors mt-2 disabled:opacity-50"
              >
                <Plus size={18} /> Add {activeTab === 'categories' ? 'Category' : 'Supplier'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column - Data Table */}
        <div className="lg:col-span-2">
          <div className="bg-[#131314] rounded-2xl border border-white/5 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/5">
                  <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Name</th>
                  <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">{activeTab === 'categories' ? 'Description' : 'Contact'}</th>
                  <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr><td colSpan={3} className="p-8 text-center"><Loader2 className="animate-spin inline text-white/40" /></td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={3} className="p-8 text-center text-white/40">No data</td></tr>
                ) : (
                  list.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="p-4 font-semibold text-white">{item.name}</td>
                      <td className="p-4 text-white/60">{activeTab === 'categories' ? item.description : item.email}</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-2 bg-white/5 hover:bg-red-500/10 text-white hover:text-red-500 rounded-lg transition-colors"
                            title="Delete"
                          >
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
    </div>
  );
}
