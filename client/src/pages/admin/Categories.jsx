import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { categoryApi } from '../../api/productApi';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';

const emptyForm = { name: '', description: '', image: '', parent: '' };

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await categoryApi.getAllFlat();
      setCategories(data.categories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || '', image: cat.image || '', parent: cat.parent?._id || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, parent: form.parent || null };
      if (editing) {
        await categoryApi.update(editing._id, payload);
        toast.success('Category updated');
      } else {
        await categoryApi.create(payload);
        toast.success('Category created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await categoryApi.remove(deleteTarget._id);
      toast.success('Category deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const topLevel = categories.filter((c) => !c.parent);
  const parentOptions = topLevel.filter((c) => !editing || c._id !== editing._id);

  if (loading) return <PageLoader />;

  return (
    <div>
      <Helmet>
        <title>Manage Categories — Habijabi Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink-50">Categories</h1>
        <button onClick={openCreate} className="btn-primary btn-sm">
          <FiPlus size={15} /> Add Category
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat._id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-ink-50">
                  {cat.parent && <span className="text-ink-500">{cat.parent.name} › </span>}
                  {cat.name}
                </p>
                <p className="text-xs text-ink-400 mt-1 line-clamp-2">{cat.description}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(cat)} className="p-2 rounded-lg text-ink-400 hover:text-gold-300 hover:bg-ink-800">
                  <FiEdit2 size={14} />
                </button>
                <button onClick={() => setDeleteTarget(cat)} className="p-2 rounded-lg text-ink-400 hover:text-red-400 hover:bg-ink-800">
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="label">Name</label>
            <input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={2} className="input resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Image URL (optional)</label>
            <input className="input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          </div>
          <div>
            <label className="label">Parent category (optional — for subcategories)</label>
            <select className="input" value={form.parent} onChange={(e) => setForm({ ...form, parent: e.target.value })}>
              <option value="">None (top-level category)</option>
              {parentOptions.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={saving} className="btn-primary mt-1">
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Category'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this category?"
        description="Categories currently in use by products cannot be deleted. Make sure no products reference it first."
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Categories;
