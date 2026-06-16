import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Loader2, Package } from 'lucide-react';
import CustomDropdown from '../../components/ui/dropdown/CustomDropdown';
import { useFetch } from '../../hooks/useFetch';
import { useMutation } from '../../hooks/useMutation';

export default function Products() {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const { data: products, loading, refetch } = useFetch('/api/products', { size: 200 }, {
    fallback: [],
    transform: (res) => res.data?.content || res.data || [],
  });
  const { data: categories } = useFetch('/api/categories', null, {
    fallback: [], transform: (res) => res.data || [],
  });
  const { mutate: del } = useMutation('delete');

  const list = Array.isArray(products) ? products : [];
  const catName = (id) => (categories || []).find((c) => c.id === id)?.name || '—';

  const filtered = list.filter((p) => {
    const matchSearch = !search || (p.name || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCategory || p.categoryId === filterCategory;
    return matchSearch && matchCat;
  });

  const handleDelete = async (id) => {
    try { await del(`/api/products/${id}`); refetch(); } catch (_) { /* ignore */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl text-white">Products Management</h1>
        <div className="flex gap-3">
          <Link to="/admin/categories" className="px-4 py-2 bg-[#131314] text-white rounded-xl border border-white/10 hover:bg-white/5 transition-colors font-medium">
            Categories
          </Link>
          <Link to="/admin/products/add" className="px-4 py-2 bg-[#00e5ff] text-black rounded-xl font-semibold hover:bg-[#00bfa5] transition-colors flex items-center gap-2">
            <Plus size={18} /> Add Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#131314] p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..." className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors" />
        </div>
        <div className="w-[200px]">
          <CustomDropdown
            label="All Categories"
            options={[{ label: 'All Categories', value: '' }, ...(categories || []).map((c) => ({ label: c.name, value: c.id }))]}
            selectedValue={filterCategory}
            onSelect={setFilterCategory}
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-[#131314] rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Product</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Category</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Price</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider">Stock</th>
                <th className="p-4 text-sm font-semibold text-white/70 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="animate-spin inline text-white/40" /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-white/40"><Package className="inline mr-2" size={18} />No products</td></tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-4">
                        <img src={product.images?.[0] || 'https://via.placeholder.com/48'} alt={product.name} className="w-12 h-12 rounded-lg object-cover border border-white/10" />
                        <span className="font-semibold text-white">{product.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-white/70">{catName(product.categoryId)}</td>
                    <td className="p-4 font-semibold text-[#00e5ff]">${(product.price || 0).toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-md text-xs font-semibold ${(product.stock || 0) > 0 ? 'bg-[#0a2918] text-[#1fd65f]' : 'bg-[#2a1114] text-[#ff4d4d]'}`}>
                        {product.stock || 0} units
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                        <Link to={`/admin/products/edit/${product.id}`} className="p-2 bg-white/5 hover:bg-yellow-500/10 text-white hover:text-yellow-500 rounded-lg transition-colors" title="Edit">
                          <Edit size={16} />
                        </Link>
                        <button onClick={() => handleDelete(product.id)} className="p-2 bg-white/5 hover:bg-red-500/10 text-white hover:text-red-500 rounded-lg transition-colors" title="Delete">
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
