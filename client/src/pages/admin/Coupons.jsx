import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { couponApi } from '../../api/orderApi';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';
import { formatDate, formatCurrency } from '../../utils/format';

const emptyForm = {
  code: '',
  description: '',
  discountType: 'percentage',
  discountValue: '',
  maxDiscountAmount: '',
  minOrderAmount: '',
  usageLimit: '',
  perUserLimit: 1,
  validUntil: '',
  isActive: true,
};

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await couponApi.getAll();
      setCoupons(data.coupons);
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

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code,
      description: c.description || '',
      discountType: c.discountType,
      discountValue: c.discountValue,
      maxDiscountAmount: c.maxDiscountAmount || '',
      minOrderAmount: c.minOrderAmount || '',
      usageLimit: c.usageLimit || '',
      perUserLimit: c.perUserLimit,
      validUntil: new Date(c.validUntil).toISOString().slice(0, 10),
      isActive: c.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        code: form.code.toUpperCase(),
        description: form.description,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
        minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : 0,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        perUserLimit: Number(form.perUserLimit) || 1,
        validUntil: form.validUntil,
        isActive: form.isActive,
      };
      if (editing) {
        await couponApi.update(editing._id, payload);
        toast.success('Coupon updated');
      } else {
        await couponApi.create(payload);
        toast.success('Coupon created');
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
      await couponApi.remove(deleteTarget._id);
      toast.success('Coupon deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <Helmet>
        <title>Manage Coupons — Habijabi Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink-50">Coupons</h1>
        <button onClick={openCreate} className="btn-primary btn-sm">
          <FiPlus size={15} /> Add Coupon
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => {
          const expired = new Date(c.validUntil) < new Date();
          return (
            <div key={c._id} className="card p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="font-mono font-bold text-gold-300 text-lg tracking-wide">{c.code}</span>
                {expired ? (
                  <span className="badge-red text-[10px]">Expired</span>
                ) : c.isActive ? (
                  <span className="badge bg-green-500/15 text-green-400 border border-green-500/25 text-[10px]">Active</span>
                ) : (
                  <span className="badge-neutral text-[10px]">Disabled</span>
                )}
              </div>
              <p className="text-sm text-ink-400 mb-3">{c.description}</p>
              <div className="text-xs text-ink-400 flex flex-col gap-1">
                <p>
                  Discount:{' '}
                  <span className="text-ink-200">
                    {c.discountType === 'percentage' ? `${c.discountValue}%` : formatCurrency(c.discountValue)}
                    {c.maxDiscountAmount ? ` (max ${formatCurrency(c.maxDiscountAmount)})` : ''}
                  </span>
                </p>
                <p>Min order: <span className="text-ink-200">{formatCurrency(c.minOrderAmount)}</span></p>
                <p>Used: <span className="text-ink-200">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</span></p>
                <p>Valid until: <span className="text-ink-200">{formatDate(c.validUntil)}</span></p>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => openEdit(c)} className="btn-secondary btn-sm !py-1.5 flex-1">
                  <FiEdit2 size={13} /> Edit
                </button>
                <button onClick={() => setDeleteTarget(c)} className="p-2 rounded-lg text-ink-400 hover:text-red-400 hover:bg-ink-800">
                  <FiTrash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
        {coupons.length === 0 && <p className="text-ink-400 col-span-full text-center py-10">No coupons created yet</p>}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Coupon' : 'Create Coupon'}>
        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Coupon code</label>
            <input required className="input uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Discount type</label>
            <select className="input" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed amount (৳)</option>
            </select>
          </div>
          <div>
            <label className="label">Discount value</label>
            <input required type="number" min="0" className="input" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
          </div>
          {form.discountType === 'percentage' && (
            <div>
              <label className="label">Max discount cap (optional)</label>
              <input type="number" min="0" className="input" value={form.maxDiscountAmount} onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })} />
            </div>
          )}
          <div>
            <label className="label">Minimum order amount</label>
            <input type="number" min="0" className="input" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} />
          </div>
          <div>
            <label className="label">Total usage limit (optional)</label>
            <input type="number" min="1" className="input" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
          </div>
          <div>
            <label className="label">Per-user limit</label>
            <input required type="number" min="1" className="input" value={form.perUserLimit} onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Valid until</label>
            <input required type="date" className="input" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-300 sm:col-span-2">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-gold-400" />
            Active
          </label>
          <button type="submit" disabled={saving} className="btn-primary sm:col-span-2 mt-1">
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Coupon'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this coupon?"
        description={`"${deleteTarget?.code}" will no longer be usable at checkout.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Coupons;
