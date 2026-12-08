import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { productApi, categoryApi } from '../../api/productApi';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';
import { formatCurrency } from '../../utils/format';

const emptyForm = {
  name: '',
  brand: '',
  category: '',
  description: '',
  shortDescription: '',
  images: '',
  price: '',
  discountPrice: '',
  stock: '',
  sku: '',
  tags: '',
  isFeatured: false,
  isTrending: false,
  isNewArrival: false,
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodData, catData] = await Promise.all([
        productApi.getAll({ limit: 100, sort: '-createdAt' }),
        categoryApi.getAllFlat(),
      ]);
      setProducts(prodData.products);
      setCategories(catData.categories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = async (product) => {
    const data = await productApi.getById(product._id);
    const p = data.product;
    setEditing(p);
    setForm({
      name: p.name,
      brand: p.brand,
      category: p.category?._id || '',
      description: p.description,
      shortDescription: p.shortDescription || '',
      images: p.images.join(', '),
      price: p.price ?? '',
      discountPrice: p.discountPrice || '',
      stock: p.stock,
      sku: p.sku || '',
      tags: p.tags?.join(', ') || '',
      isFeatured: p.isFeatured,
      isTrending: p.isTrending,
      isNewArrival: p.isNewArrival,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        brand: form.brand,
        category: form.category,
        description: form.description,
        shortDescription: form.shortDescription,
        images: form.images.split(',').map((s) => s.trim()).filter(Boolean),
        price: form.price === '' ? null : Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        stock: Number(form.stock),
        sku: form.sku || undefined,
        tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean),
        isFeatured: form.isFeatured,
        isTrending: form.isTrending,
        isNewArrival: form.isNewArrival,
      };

      if (editing) {
        await productApi.update(editing._id, payload);
        toast.success('Product updated');
      } else {
        await productApi.create(payload);
        toast.success('Product created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await productApi.remove(deleteTarget._id);
      toast.success('Product removed');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <PageLoader />;

  return (
    <div>
      <Helmet>
        <title>Manage Products — Habijabi Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink-50">Products</h1>
        <button onClick={openCreate} className="btn-primary btn-sm">
          <FiPlus size={15} /> Add Product
        </button>
      </div>

      <div className="relative mb-5 max-w-sm">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          className="input pl-11 text-sm"
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-700/60 text-ink-400 text-left">
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Price</th>
              <th className="px-5 py-3 font-medium">Stock</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p._id} className="border-b border-ink-800 last:border-0 hover:bg-ink-800/40">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.images?.[0]} alt="" className="w-10 h-10 rounded-lg object-cover bg-ink-800" />
                    <span className="text-ink-100 line-clamp-1 max-w-[220px]">{p.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-ink-400">{p.category?.name || '—'}</td>
                <td className="px-5 py-3 text-gold-300 font-medium">{p.price == null ? 'On request' : formatCurrency(p.discountPrice || p.price)}</td>
                <td className="px-5 py-3">
                  <span className={p.stock <= 0 ? 'text-red-400' : p.stock <= 10 ? 'text-gold-400' : 'text-ink-300'}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-5 py-3">
                  {p.isActive ? (
                    <span className="badge bg-green-500/15 text-green-400 border border-green-500/25">Active</span>
                  ) : (
                    <span className="badge-neutral">Hidden</span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2 justify-end">
                    <button onClick={() => openEdit(p)} className="p-2 rounded-lg text-ink-400 hover:text-gold-300 hover:bg-ink-800">
                      <FiEdit2 size={15} />
                    </button>
                    <button onClick={() => setDeleteTarget(p)} className="p-2 rounded-lg text-ink-400 hover:text-red-400 hover:bg-ink-800">
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-ink-400">
                  No products found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add New Product'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Product name</label>
            <input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Brand</label>
            <input className="input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </div>
          <div>
            <label className="label">Category</label>
            <select required className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.parent ? `— ${c.name}` : c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Short description</label>
            <input className="input" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Full description</label>
            <textarea required rows={3} className="input resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Image URLs (comma-separated)</label>
            <input required className="input" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} placeholder="https://..., https://..." />
          </div>
          <div>
            <label className="label">Price (৳)</label>
            <input type="number" min="0" step="0.01" placeholder="Ask for price" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <div>
            <label className="label">Discount price (optional)</label>
            <input type="number" min="0" step="0.01" className="input" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} />
          </div>
          <div>
            <label className="label">Stock quantity</label>
            <input required type="number" min="0" className="input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </div>
          <div>
            <label className="label">SKU (optional)</label>
            <input className="input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Tags (comma-separated)</label>
            <input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          </div>
          <div className="sm:col-span-2 flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-sm text-ink-300">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="accent-gold-400" />
              Featured
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-300">
              <input type="checkbox" checked={form.isTrending} onChange={(e) => setForm({ ...form, isTrending: e.target.checked })} className="accent-gold-400" />
              Trending
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-300">
              <input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} className="accent-gold-400" />
              New Arrival
            </label>
          </div>
          <button type="submit" disabled={saving} className="btn-primary sm:col-span-2 mt-2">
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Product'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove this product?"
        description={`"${deleteTarget?.name}" will be hidden from the storefront. This can be reversed by re-activating it later.`}
        confirmLabel="Remove"
      />
    </div>
  );
};

export default Products;
