import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, Box, Upload } from 'lucide-react';
import CustomDropdown from '../../components/ui/dropdown/CustomDropdown';
import { useFetch } from '../../hooks/useFetch';
import { productApi, mediaApi } from '../../api';

const slugify = (s) => (s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function AddEditProduct() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const { data: categories } = useFetch('/api/categories', null, { fallback: [], transform: (r) => r.data || [] });
  const { data: suppliers } = useFetch('/api/suppliers', null, { fallback: [], transform: (r) => r.data || [] });

  const [form, setForm] = useState({
    name: '', slug: '', price: '', stock: '', description: '', categoryId: '', supplierId: '', model3dUrl: '', image: '',
  });
  const [attributes, setAttributes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef(null);

  useEffect(() => {
    if (!isEdit) return;
    productApi.getById(id).then((res) => {
      const p = res.data || {};
      setForm({
        name: p.name || '', slug: p.slug || '', price: p.price ?? '', stock: p.stock ?? '',
        description: p.description || '', categoryId: p.categoryId || '', supplierId: p.supplierId || '',
        model3dUrl: p.model3dUrl || '', image: p.images?.[0] || '',
      });
      if (p.attributes) {
        setAttributes(Object.entries(p.attributes).map(([key, value], i) => ({ id: i, key, value: String(value) })));
      }
    }).catch(() => {});
  }, [id, isEdit]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const { url } = await mediaApi.upload(file, 'astar-galaxy/products');
      set('image', url);
    } catch (_) {
      setError('Failed to upload image.');
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };
  const addAttribute = () => setAttributes((a) => [...a, { id: Date.now(), key: '', value: '' }]);
  const removeAttribute = (aid) => setAttributes((a) => a.filter((x) => x.id !== aid));
  const updateAttr = (aid, field, val) => setAttributes((a) => a.map((x) => (x.id === aid ? { ...x, [field]: val } : x)));

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Product name is required.'); return; }
    setSaving(true);
    setError(null);
    const attrObj = {};
    attributes.forEach((a) => { if (a.key.trim()) attrObj[a.key.trim()] = a.value; });
    const payload = {
      name: form.name,
      slug: form.slug || slugify(form.name),
      price: Number(form.price) || 0,
      stock: Number(form.stock) || 0,
      description: form.description,
      categoryId: form.categoryId || null,
      supplierId: form.supplierId || null,
      model3dUrl: form.model3dUrl || null,
      images: form.image ? [form.image] : [],
      attributes: attrObj,
    };
    try {
      if (isEdit) await productApi.update(id, payload);
      else await productApi.create(payload);
      navigate('/admin/products');
    } catch (_) {
      setError('Failed to save product.');
      setSaving(false);
    }
  };

  const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00e5ff]/50 transition-colors';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={20} className="text-white" />
        </button>
        <h1 className="text-3xl text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 space-y-6">
            <h2 className="text-xl text-white mb-4 border-b border-white/5 pb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Product Name</label>
                <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Nebula Cruiser X1" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Slug</label>
                  <input type="text" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto from name" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Price ($)</label>
                  <input type="number" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="45000" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Stock</label>
                  <input type="number" value={form.stock} onChange={(e) => set('stock', e.target.value)} placeholder="10" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Category</label>
                  <CustomDropdown
                    label="Category"
                    options={[{ label: 'None', value: '' }, ...(categories || []).map((c) => ({ label: c.name, value: c.id }))]}
                    selectedValue={form.categoryId}
                    onSelect={(v) => set('categoryId', v)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Supplier</label>
                <CustomDropdown
                  label="Supplier"
                  options={[{ label: 'None', value: '' }, ...(suppliers || []).map((s) => ({ label: s.name, value: s.id }))]}
                  selectedValue={form.supplierId}
                  onSelect={(v) => set('supplierId', v)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Description</label>
                <textarea rows="4" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Detailed description..." className={`${inputCls} resize-none`}></textarea>
              </div>
            </div>
          </div>

          <div className="bg-[#131314] p-6 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <h2 className="text-xl text-white">Dynamic Attributes</h2>
              <button type="button" onClick={addAttribute} className="px-3 py-1.5 bg-[#00e5ff]/10 text-[#00e5ff] rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-[#00e5ff]/20 transition-colors">
                <Plus size={16} /> Add Attribute
              </button>
            </div>
            <div className="space-y-4">
              {attributes.map((attr) => (
                <div key={attr.id} className="flex gap-4 items-start">
                  <input type="text" placeholder="Key (e.g. Engine Type)" value={attr.key} onChange={(e) => updateAttr(attr.id, 'key', e.target.value)} className={`${inputCls} flex-1 text-sm`} />
                  <input type="text" placeholder="Value (e.g. Ion)" value={attr.value} onChange={(e) => updateAttr(attr.id, 'value', e.target.value)} className={`${inputCls} flex-1 text-sm`} />
                  <button onClick={() => removeAttribute(attr.id)} className="p-2.5 text-white/40 hover:text-red-500 bg-white/5 hover:bg-red-500/10 rounded-xl transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {attributes.length === 0 && (
                <p className="text-white/40 text-center py-4 text-sm">No attributes added.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 space-y-6">
            <h2 className="text-xl text-white mb-4 border-b border-white/5 pb-4">Media</h2>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Thumbnail Image</label>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploadingImage}
                className="w-full py-3 px-4 border border-dashed border-white/20 hover:border-aurora-cyan/50 hover:bg-white/5 rounded-xl text-sm text-white/70 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Upload size={16} /> {uploadingImage ? 'Uploading...' : 'Upload image'}
              </button>
              <input
                type="text"
                value={form.image}
                onChange={(e) => set('image', e.target.value)}
                placeholder="or paste image URL (https://...)"
                className={`${inputCls} text-sm mt-3`}
              />
              {form.image && <img src={form.image} alt="preview" className="mt-3 w-full h-32 object-cover rounded-xl border border-white/10" />}
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">3D Model URL (.glb)</label>
              <div className="relative">
                <Box size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="text" value={form.model3dUrl} onChange={(e) => set('model3dUrl', e.target.value)} placeholder="/models/spaceship.glb" className={`${inputCls} pl-11 text-sm`} />
              </div>
            </div>
          </div>

          <div className="bg-[#131314] p-6 rounded-2xl border border-white/5 space-y-6">
            <h2 className="text-xl text-white mb-4 border-b border-white/5 pb-4">Publishing</h2>
            {error && <p className="text-red-300 text-sm">{error}</p>}
            <button onClick={handleSave} disabled={saving} className="w-full py-4 bg-[linear-gradient(135deg,#00e5ff,#0097a7)] text-black font-semibold rounded-xl flex items-center justify-center gap-2 transition-all hover:-translate-y-1 disabled:opacity-50">
              <Save size={20} /> {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
